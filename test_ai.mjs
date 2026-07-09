import { generateText } from './src/services/ai/providerRouter.js';
import dotenv from 'dotenv';
dotenv.config();

async function runTest() {
  console.log("Testing AssignAI NVIDIA NIM Integration...");
  if (!process.env.NVIDIA_API_KEY) {
    console.error("No NVIDIA_API_KEY found in environment.");
    // We can't actually hit the API without the key, so we'll just mock it or assume it fails
  }
  
  try {
    const res = await generateText("Say hello world", { maxTokens: 50 });
    console.log("Result:", res);
  } catch (e) {
    console.error("Test failed:", e);
  }
}

runTest();
