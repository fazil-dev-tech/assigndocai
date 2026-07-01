import { useCallback } from 'react';
import { parseJsonSafe } from '@/utils/jsonUtils';

export function useUltraThinGenerator({ 
  setGenLogs, 
  setGenProgress, 
  setStreamPreviews, 
  setGenerating, 
  setReport,
  toast,
  user
}) {
  const startV2Batch = useCallback(async (questions, form, wizardMode) => {
    setGenerating(true);
    setGenLogs([]);
    setGenProgress(0);
    setStreamPreviews({});

    return new Promise(async (resolve, reject) => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/copilot/v2-batch', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
          },
          body: JSON.stringify({ questions, form, wizardMode })
        });

        if (!response.ok) {
          throw new Error(`Failed to start V2 Batch: ${response.statusText}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        const v2Answers = {};

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('data:')) {
              try {
                const jsonStr = trimmed.substring(5).trim();
                if (jsonStr === '[DONE]') continue;
                const json = parseJsonSafe(jsonStr);

                switch (json.type) {
                  case 'log':
                    setGenLogs(prev => {
                      const c = [...prev];
                      if (c.length > 0 && c[c.length - 1].status === 'active') {
                         c[c.length - 1].status = 'done';
                      }
                      c.push({ text: json.msg, status: 'active' });
                      return c;
                    });
                    break;
                  case 'progress':
                    setGenProgress(json.val);
                    break;
                  case 'preview':
                    setStreamPreviews(prev => ({ ...prev, [json.id]: json.text }));
                    break;
                  case 'complete':
                    v2Answers[json.id] = json.text;
                    setGenLogs(prev => {
                      const c = [...prev];
                      if (c.length > 0 && c[c.length - 1].status === 'active') {
                         c[c.length - 1].status = 'done';
                      }
                      return c;
                    });
                    break;
                  case 'done':
                    setGenLogs(prev => {
                      const c = [...prev];
                      if (c.length > 0 && c[c.length - 1].status === 'active') {
                         c[c.length - 1].status = 'done';
                      }
                      return c;
                    });
                    
                    // Construct final answers array
                    const answersArray = questions.map((q, idx) => {
                      return {
                        unit: q.unit,
                        num: q.num || idx + 1,
                        text: q.text,
                        answerHTML: v2Answers[q.id] || '<p>Error generating this section.</p>',
                        wizardMode
                      };
                    });

                    // We skip DB upload in hook, do it in page or just setReport here.
                    // Actually, let's let page.js handle DB upload, or do it here:
                    setGenLogs(prev => [...prev, { text: '💾 Archiving to cloud database...', status: 'active' }]);
                    
                    const wordCount = answersArray.reduce((sum, a) => sum + String(a.answerHTML || '').replace(/<[^>]+>/g, '').split(/\s+/).length, 0);
                    try {
                      const studentNames = form.students?.map(s => s.name).filter(Boolean).join(', ') || '';
                      const finalSubject = studentNames ? `${form.subject} | Student: ${studentNames}` : form.subject;
                      const finalUserId = user?.id || `guest_${Math.random().toString(36).substring(2, 15)}`;

                      const apiRes = await fetch('/api/reports', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          ...(token && { 'Authorization': `Bearer ${token}` })
                        },
                        body: JSON.stringify({
                          userId: finalUserId,
                          title: form.title || form.subject || 'AI Document',
                          subject: finalSubject,
                          htmlContent: JSON.stringify(answersArray.map((a, idx) => idx === 0 ? { ...a, wizardMode } : a)),
                          wordCount: wordCount
                        })
                      });

                      if (apiRes.ok) {
                        setGenLogs(prev => { const c = [...prev]; c[c.length - 1] = { text: '💾 Report archived!', status: 'done' }; return c; });
                      } else {
                        setGenLogs(prev => { const c = [...prev]; c[c.length - 1] = { text: '⚠️ DB save failed', status: 'error' }; return c; });
                      }
                    } catch (e) {
                      setGenLogs(prev => { const c = [...prev]; c[c.length - 1] = { text: '⚠️ DB save skipped', status: 'error' }; return c; });
                    }

                    setGenProgress(100);
                    setReport({ reportData: form, answers: answersArray });
                    setGenLogs(prev => [...prev, { text: '🎉 All done! Report saved locally.', status: 'done' }]);
                    toast('Report generated successfully (V2 Engine)!', 'success');
                    localStorage.removeItem('assignai-form');

                    setGenerating(false);
                    resolve(answersArray);
                    break;
                  case 'error':
                    setGenLogs(prev => [...prev, { text: `❌ ${json.msg}`, status: 'error' }]);
                    break;
                }
              } catch (err) {
                console.error('Error parsing SSE:', err);
              }
            }
          }
        }
      } catch (error) {
        console.error(error);
        setGenLogs(prev => [...prev, { text: `❌ Fatal Error: ${error.message}`, status: 'error' }]);
        setGenerating(false);
        reject(error);
      }
    });
  }, [setGenLogs, setGenProgress, setStreamPreviews, setGenerating, setReport, toast, user]);

  return { startV2Batch };
}
