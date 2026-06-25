import axios from 'axios';

export async function geminiGenerate(prompt, model = 'gemini-1.5-flash') {
  const apiKey = process.env.GEMINI_API_KEY;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  
  const payload = {
    contents: [{ parts: [{ text: prompt }] }]
  };
  
  const response = await axios.post(url, payload, {
    headers: { "Content-Type": "application/json" }
  });

  return response.data.candidates[0].content.parts[0].text;
}
