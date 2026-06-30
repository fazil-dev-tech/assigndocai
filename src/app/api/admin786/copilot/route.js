import { NextResponse } from 'next/server';
import { requireAdmin } from '@/utils/authMiddleware';

export async function POST(req) {
  try {
    await requireAdmin(req);
    const { stats, users, uptime } = await req.json();

    const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

    if (!OPENROUTER_API_KEY) {
      return NextResponse.json({ error: "Missing OpenRouter API Key" }, { status: 500 });
    }

    const prompt = `You are the Chief Analytics Officer for AssignAI. 
    Analyze the following platform metrics and provide a 3-paragraph executive summary on business health, user adoption, and token economy. 
    Metrics:
    - Total Users: ${users}
    - Total Documents Compiled: ${stats.reports}
    - Total Tokens Burned: ${stats.words}
    - System Uptime: ${uptime} Days
    
    Make it sound highly professional, futuristic, and encouraging. Focus on the exponential value of AI automation. Use bold text for key metrics.`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "nvidia/llama-3.1-nemotron-70b-instruct",
        messages: [{ role: "user", content: prompt }]
      })
    });

    const data = await response.json();
    const aiText = data.choices[0].message.content;

    return NextResponse.json({ report: aiText });
  } catch (err) {
    console.error('Admin AI Copilot Error:', err);
    return NextResponse.json({ error: "Failed to generate insights." }, { status: 500 });
  }
}
