import axios from 'axios';

export async function openRouterGenerate(prompt, model = 'anthropic/claude-3-haiku') {
  const url = "https://openrouter.ai/api/v1/chat/completions";
  const payload = {
    model: model,
    messages: [{ role: 'user', content: prompt }]
  };
  
  const response = await axios.post(url, payload, {
    headers: {
      "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      "Content-Type": "application/json"
    }
  });

  return response.data.choices[0].message.content;
}
