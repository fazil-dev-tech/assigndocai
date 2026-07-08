/**
 * Verifies academic citations by looking them up in public databases (Crossref).
 */
export async function verifyCitations(citationsArray) {
  if (!citationsArray || !citationsArray.length) return [];

  // Run verifications in parallel with a concurrency limit if needed, 
  // but usually citations are < 10. Let's just do Promise.all.
  const verificationPromises = citationsArray.map(async (cite) => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000); // 4s timeout per check

      const res = await fetch(`https://api.crossref.org/works?query.bibliographic=${encodeURIComponent(cite)}&select=title,URL,DOI&rows=1`, {
        headers: {
          'User-Agent': 'AssignAI/1.0 (mailto:admin@assignai.com)'
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        return {
          text: cite,
          verified: false,
          sourceUrl: `https://scholar.google.com/scholar?q=${encodeURIComponent(cite)}`
        };
      }

      const data = await res.json();
      const items = data?.message?.items || [];

      if (items.length > 0) {
        const topHit = items[0];
        return {
          text: cite,
          verified: true,
          sourceUrl: topHit.URL || `https://doi.org/${topHit.DOI}` || `https://scholar.google.com/scholar?q=${encodeURIComponent(cite)}`,
          titleMatch: topHit.title?.[0]
        };
      } else {
        return {
          text: cite,
          verified: false,
          sourceUrl: `https://scholar.google.com/scholar?q=${encodeURIComponent(cite)}`
        };
      }
    } catch (e) {
      // On network failure or timeout, fallback to unverified Google Scholar link
      return {
        text: cite,
        verified: false,
        sourceUrl: `https://scholar.google.com/scholar?q=${encodeURIComponent(cite)}`
      };
    }
  });

  return await Promise.all(verificationPromises);
}
