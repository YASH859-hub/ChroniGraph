# ChroniGraph

ChroniGraph is an educational explainable multimorbidity interaction analysis platform. It processes disparate medical contexts (conditions, medications, laboratory values) and uses a forward-chaining reasoning engine to generate clear interaction explanations and highlight potential care gaps.

## Architecture

The system features:
- A sophisticated React frontend with Tailwind CSS and Vite.
- A custom "Biological Pathway Map" built using React Flow and Dagre.
- A clinical AI co-pilot powered by Gemini.
- A custom forward-chaining Explanation Engine written in TypeScript (Node.js backend).

## Future C++ Engine Migration

As the rule-base grows, the reasoning pipeline can be migrated to a high-performance C++20 engine. The system is architected to allow swapping the core logic behind the API layer without front-end refactoring.

The project now includes a compatibility adapter at [server/engine/EngineAdapter.ts](./server/engine/EngineAdapter.ts) so the runtime can move between the current TypeScript engine and a future Wasm/C++ engine without changing the HTTP contract.

A scaffold for the Wasm migration sits in [server/engine/wasm](./server/engine/wasm), including the Embind source and setup notes. This is the migration path described in [MIGRATION.md](./MIGRATION.md).

If you are ready to migrate the engine to C++, you can use the prompt provided below.

### LLM Prompt for C++ Migration

Copy and paste the following prompt into an LLM (such as Gemini) to generate the C++ implementation:

---

**Prompt for LLM:**

> Please migrate the TypeScript-based forward-chaining reasoning engine from the `ChroniGraph` project into a highly performant C++20 implementation. 
> 
> Currently, the core engine (located in `server/engine/ExplanationEngine.ts`) processes a patient's medical context against a set of rules (where rules contain `requiredFacts` and `generatedFacts`). It uses a forward-chaining algorithm to continuously evaluate facts until no new inferences can be made, preventing infinite loops via state hashing.
> 
> Please provide the following:
> 
> 1. **Data Models**: Implement robust C++20 structs/classes for the core domain objects (`PatientCase`, `Rule`, `Inference`, and `AnalysisResult`).
> 2. **Core Algorithm**: Replicate the forward-chaining evaluation loop. Optimize the rule matching process using `std::unordered_set` or `std::unordered_map` for fast fact lookups and O(1) state hashing.
> 3. **Node.js Integration**: Wrap the C++ engine using `node-addon-api` (N-API). Expose a function (e.g., `RunAnalysis(patientCase, knowledgeBase)`) that can be natively imported and executed by the existing Express.js backend, acting as a drop-in replacement for the TypeScript `ExplanationEngine`.
> 4. **Build Configuration**: Provide the necessary `binding.gyp` or `CMakeLists.txt` file to compile the module for use in a Node.js environment (via `node-gyp`).
> 5. **Safety**: Ensure memory safety and avoid unnecessary deep copies during the evaluation loop.

---
