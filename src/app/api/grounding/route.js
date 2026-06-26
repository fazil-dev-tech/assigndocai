import { NextResponse } from 'next/server';
import { requireAuth, AuthError } from '@/utils/authMiddleware';
import rateLimit from '@/utils/rateLimit';

const limiter = rateLimit({ interval: 60000 });

export async function POST(request) {
  try {
    const user = await requireAuth(request);
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    try { await limiter.check(NextResponse, 30, ip); } catch { return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 }); }

    const { subject, title } = await request.json();

    if (!subject || !title) {
      return NextResponse.json({ error: "Missing subject or title" }, { status: 400 });
    }

    const searchQuery = encodeURIComponent(`${title} ${subject}`);
    let contextParts = [];
    let sources = [];
    
    // 1. Search Wikipedia
    try {
      const searchRes = await fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${searchQuery}&utf8=&format=json&origin=*`);
      if (!searchRes.ok) throw new Error("Wiki search failed");
      const searchData = await searchRes.json();
      
      if (searchData.query.search.length > 0) {
        const pageId = searchData.query.search[0].pageid;
        const pageTitle = searchData.query.search[0].title;
        const detailRes = await fetch(`https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exsentences=7&exlimit=1&titles=${pageTitle}&explaintext=1&format=json&origin=*`);
        if (!detailRes.ok) throw new Error("Wiki detail failed");
        const detailData = await detailRes.json();
        contextParts.push(`[Wikipedia: ${pageTitle}] ` + detailData.query.pages[pageId].extract);
        sources.push(`Wikipedia: ${pageTitle}`);
      }
    } catch (e) {
      console.warn("Wikipedia fetch failed:", e);
    }

    // 2. Search Semantic Scholar API for academic context
    try {
      // Query Semantic Scholar for the top paper abstract
      const semanticRes = await fetch(`https://api.semanticscholar.org/graph/v1/paper/search?query=${searchQuery}&limit=2&fields=title,abstract,authors,year`, {
        headers: { 'Accept': 'application/json' }
      });
      if (!semanticRes.ok) throw new Error("Semantic Scholar failed");
      const semanticData = await semanticRes.json();
      
      if (semanticData.data && semanticData.data.length > 0) {
        for (const paper of semanticData.data) {
          if (paper.abstract) {
            contextParts.push(`[Academic Paper (${paper.year}): ${paper.title}] ` + paper.abstract.substring(0, 500) + '...');
            sources.push(`Semantic Scholar: ${paper.title}`);
          }
        }
      }
    } catch (e) {
      console.warn("Semantic Scholar fetch failed:", e);
    }

    const context = contextParts.join('\n\n');

    if (!context) {
      return NextResponse.json({ context: "No specific academic context found.", sources: [] });
    }

    return NextResponse.json({ context, source: sources.join(', ') }, { status: 200 });

  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Multi-source Grounding Error:", error);
    return NextResponse.json({ error: "Failed to fetch factual context." }, { status: 500 });
  }
}
