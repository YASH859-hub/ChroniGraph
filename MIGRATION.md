# Migration Guide: TypeScript to C++ Reasoning Engine

This document outlines the architectural considerations, steps, and best practices for migrating the ChroniGraph forward-chaining reasoning engine from TypeScript to a high-performance C++ implementation compiled to WebAssembly (Wasm).

## 1. Architectural Considerations

Currently, the `ExplanationEngine` runs in a Node.js environment using TypeScript. While this is sufficient for small-to-medium knowledge bases, scaling to thousands of rules and massive patient histories can cause event-loop blocking.

Migrating to C++ requires establishing a strict **foreign function interface (FFI)** boundary. 
- **The Core Engine (C++)**: Handles the state management, rule matching, hashing, and inference loops.
- **The Application Layer (Node.js/TS)**: Handles HTTP requests, database I/O, AI integrations (Gemini), and presentation.

## 2. WebAssembly (Wasm) Compilation Setup using Emscripten

Instead of using Node Addons (`node-addon-api`), compiling the C++ engine to WebAssembly using Emscripten offers extreme portability. It allows the exact same engine to run on the Node.js backend or potentially directly in the browser.

### Setup Instructions

1. **Install Emscripten (emsdk):**
   ```bash
   git clone https://github.com/emscripten-core/emsdk.git
   cd emsdk
   ./emsdk install latest
   ./emsdk activate latest
   source ./emsdk_env.sh
   ```

2. **C++ Implementation with Embind:**
   Use Embind to expose C++ classes and functions to JavaScript seamlessly.
   ```cpp
   #include <emscripten/bind.h>
   #include <string>

   using namespace emscripten;

   std::string runAnalysis(std::string patientDataJson, std::string rulesJson) {
       // 1. Deserialize JSON
       // 2. Run Forward-Chaining Engine
       // 3. Return Results as JSON string
       return "{}";
   }

   EMSCRIPTEN_BINDINGS(engine_module) {
       function("runAnalysis", &runAnalysis);
   }
   ```

3. **Compilation Command:**
   ```bash
   emcc engine.cpp -o engine.js -O3 -lembind -s MODULARIZE=1 -s EXPORT_NAME="createEngine"
   ```

## 3. Performance Trade-offs

When migrating to C++ via Wasm, you must carefully balance computation gains against data transfer overhead.

### Pros
- **Raw Computation Speed**: C++ optimized with `-O3` excels at the heavy graph traversals, bitwise operations, and hashing required for forward-chaining.
- **Predictable Memory**: Bypasses the V8 garbage collector, preventing unpredictable latency spikes during heavy inference loads.

### Cons (The FFI Bottleneck)
- **Serialization Overhead**: Passing complex JavaScript objects across the JS/Wasm boundary is expensive. You cannot pass native JS objects directly; they must be serialized to JSON (or a binary format) in JS, passed as a string, and deserialized in C++.
- **Binary Size**: Bundling C++ standard libraries (like `<unordered_map>`, JSON parsers) increases the Wasm binary size.

### Optimizations
To mitigate serialization overhead, pass data across the boundary *once* per request. Avoid "chatty" interfaces where JavaScript queries Wasm in a tight loop.

## 4. Strategies for Maintaining Type Safety

Moving from TypeScript to C++ risks losing the tight type coupling between the frontend data models and the engine's internal representation.

### Type Synchronization
1. **Single Source of Truth**: Use a schema definition language like **Protocol Buffers (protobuf)** or **FlatBuffers**. 
   - Compile the schema to generate both C++ structs and TypeScript interfaces automatically.
   - This guarantees that both environments expect the exact same memory layout and property names.
2. **JSON Schema Validation**: If sticking to JSON serialization, validate the payload on the C++ side using a strict schema (e.g., using `nlohmann/json` schema validators) before executing logic.
3. **TypeScript Definitions for Wasm**: Create a strict `.d.ts` declaration file for the generated Emscripten module.
   ```typescript
   export interface EngineModule {
     runAnalysis(patientDataJson: string, rulesJson: string): string;
   }
   export default function createEngine(): Promise<EngineModule>;
   ```

## 5. Migration Execution Plan

1. **Phase 1: Interface Definition**: Extract the current TypeScript engine into a pure interface. Write deterministic unit tests for the current TypeScript engine to serve as a baseline.
2. **Phase 2: C++ Prototyping**: Implement the engine in C++ locally. Use a library like `nlohmann/json` for parsing. Test against the same JSON fixtures used in Phase 1.
3. **Phase 3: Wasm Integration**: Setup Emscripten, compile the module, and write the Node.js wrapper to interact with the `.wasm` file.
4. **Phase 4: Shadow Testing**: In production/staging, run both engines in parallel. Return the TS engine's result to the user, but log any discrepancies between the TS and C++ outputs.
5. **Phase 5: Cutover**: Once 100% parity is achieved, deprecate the TS engine and route all traffic to the Wasm module.
