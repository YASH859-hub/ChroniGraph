import { Router } from "express";
import { GoogleGenAI } from "@google/genai";
import { DEMO_PATIENTS } from "../data/demo-patients";
import { DEMO_RULES } from "../data/demo-rules";
import { createReasoningEngine } from "../engine/EngineAdapter";
import { PatientData } from "../../shared/types";

const modelFallbacks = [
  process.env.GEMINI_MODEL || "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
  "gemini-1.5-flash"
];

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function generateChatResponse(contents: any[]) {
  let lastError: unknown = null;

  for (const model of modelFallbacks) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: "You are a specialized clinical AI assistant for ChroniGraph. Your role is to help users analyze complex patient cases, explain multimorbidity interactions, and answer questions about medical reasoning. Keep your answers focused, professional, and explain complex concepts simply. Never give direct medical advice for real patients.",
        }
      });

      if (response?.text) {
        return response.text;
      }
    } catch (error) {
      lastError = error;
      console.warn(`Gemini model failed: ${model}`, error instanceof Error ? error.message : error);
    }
  }

  throw lastError ?? new Error("Gemini request failed");
}

const router = Router();

router.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

router.post("/chat", async (req, res) => {
  try {
    const { history, message } = req.body;
    
    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        contents.push({ role: msg.role, parts: [{ text: msg.text }] });
      });
    }
    
    contents.push({ role: 'user', parts: [{ text: message }] });

    const text = await generateChatResponse(contents);
    res.json({ text });
  } catch (error: any) {
    console.error("Chat Error:", error);
    res.status(500).json({ error: error.message || "Failed to process chat" });
  }
});

router.get("/demo-patients", (req, res) => {
  res.json(DEMO_PATIENTS);
});

router.get("/demo-patients/:id", (req, res) => {
  const patient = DEMO_PATIENTS.find(p => p.patientId === req.params.id);
  if (!patient) {
    res.status(404).json({ error: "Patient not found" });
    return;
  }
  res.json(patient);
});

router.get("/rules", (req, res) => {
  res.json(DEMO_RULES);
});

router.post("/analyze", async (req, res) => {
  try {
    const patientData: PatientData = req.body;
    
    // Basic validation
    if (!patientData || !patientData.patientId) {
      res.status(400).json({ error: "Invalid patient data" });
      return;
    }

    const engine = createReasoningEngine(DEMO_RULES);
    const result = await engine.analyze(patientData);
    
    res.json(result);
  } catch (error: any) {
    console.error("Analysis Error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze" });
  }
});

export default router;
