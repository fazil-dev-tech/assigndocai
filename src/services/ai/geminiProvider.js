import axios from 'axios';

export async function geminiGenerate(prompt, model = 'gemini-1.5-flash') {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  
  const payload = {
    contents: [{ parts: [{ text: prompt }] }]
  };
  
  const response = await axios.post(url, payload, {
    headers: { 
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey
    }
  });

  const text = response?.data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Failed to parse Gemini response or empty response returned');
  }

  return text;
}
