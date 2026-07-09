import { useState, useEffect } from 'react';
import JSZip from 'jszip';
import localforage from 'localforage';

export function useBatchGenerator({ toast, setView, user, form, extractedQuestions, includeImages, fetchSecure }) {
  const [batchStep, setBatchStep] = useState(0);
  const [batchMode, setBatchMode] = useState('question_paper');
  const [batchStudents, setBatchStudents] = useState([]);
  const [batchLogs, setBatchLogs] = useState([]);
  const [batchReports, setBatchReports] = useState(null);

  const compileBatchZip = async (reports, form, customDocConfig = null) => {
    setIsBatchGenerating(true);
    setBatchLogs(l => [...l, '📦 Compiling final ZIP archive...']);
    try {
      const zip = new JSZip();
      for (const result of reports) {
        if (!result) continue;
        const { student, answers } = result;
        if (!student || !answers) continue;

        try {
          const docxResp = await fetchSecure('/api/export/docx', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              reportData: { 
                ...form, 
                students: [student],
                docConfig: customDocConfig || (form.isAdmin ? { marginSize: '13mm' } : undefined)
              },
              answers
            })
          });
          if (docxResp.ok) {
            const blob = await docxResp.blob();
            zip.file(`${student.roll}_${student.name.replace(/\s+/g, '_')}_Assignment.docx`, blob);
          }
        } catch (e) { console.error("Docx error:", e); }

        if (user && form.saveToCloud) {
          fetchSecure('/api/reports', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: form.title || 'Untitled Report',
              subject: `${form.subject} | Student: ${student.name}`,
              wordCount: answers.reduce((acc, a) => acc + (a.answerHTML?.length || 0) / 6, 0),
              htmlContent: JSON.stringify({ answers, form, student })
            })
          }).catch(err2 => console.error("Could not backup to cloud:", err2));
        }
      }

      // IndexedDB Admin History System (Virtually unlimited capacity)
      if (form.isAdmin && reports && reports.length > 0) {
        try {
          const historyRecord = {
            id: `batch_${Date.now()}`,
            timestamp: new Date().toISOString(),
            title: form.title || 'Untitled Batch',
            subject: form.subject || 'N/A',
            mode: batchMode,
            studentsCount: reports.length,
            reports // Store full payload securely in IndexedDB
          };
          const existingHistory = (await localforage.getItem('admin_batch_history')) || [];
          const newHistory = [historyRecord, ...existingHistory].slice(0, 50); // Keep last 50 batches easily
          await localforage.setItem('admin_batch_history', newHistory);
        } catch (storageErr) {
          console.error("IndexedDB batch history failed:", storageErr);
        }
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      setBatchZipBlob(zipBlob);
      setBatchLogs(l => [...l, `💾 Ready to download!`]);
    } catch (e) {
      console.error("ZIP Compilation Error:", e);
    } finally {
      setIsBatchGenerating(false);
    }
  };

  const [batchProgress, setBatchProgress] = useState(0);
  const [isBatchGenerating, setIsBatchGenerating] = useState(false);
  const [batchZipBlob, setBatchZipBlob] = useState(null);
  const [isAnalyzingCSV, setIsAnalyzingCSV] = useState(false);

  const startBatchWizard = () => { 
    setView('batch-wizard'); 
    setBatchStep(0); 
    setBatchLogs([]); 
    setBatchProgress(0); 
    setBatchZipBlob(null); 
    setBatchStudents([]); 
    setBatchMode('question_paper'); 
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const shouldStartBatch = sessionStorage.getItem('auto_start_batch');
      if (shouldStartBatch === 'true') {
        sessionStorage.removeItem('auto_start_batch');
        startBatchWizard();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCSVUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const text = ev.target.result;
      
      setIsAnalyzingCSV(true);
      toast("🤖 AI is analyzing and mapping your data...", "info");
      
      try {
        const res = await fetchSecure('/api/copilot/analyze-csv', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rawText: text, batchMode })
        });
        
        const data = await res.json();
        
        if (res.ok && data.success && data.students && data.students.length > 0) {
          const students = data.students.map((s, i) => ({
            ...s,
            id: i,
            selected: true,
            name: s.name || `Student ${i + 1}`,
            roll: s.roll || '',
            topic: s.topic || form.subject,
            projectIdea: s.projectIdea || `${form.subject} Project`
          }));
          setBatchStudents(students);
          setBatchStep(3.5); // New step for bulk selection
          toast("✅ AI perfectly mapped your students!", "success");
          return;
        } else {
          throw new Error(data.error || "AI failed to parse");
        }
      } catch (err) {
        console.warn("AI CSV Parser failed, falling back to regex parser.", err);
        toast("⚠️ AI parsing failed. Falling back to standard parser.", "warning");
        
        // Legacy regex fallback
        const lines = text.split('\n').filter(l => l.trim().length > 0);
        const students = lines.map((l, i) => {
          const parts = l.split(',');
          if (batchMode === 'professional_report') {
            return {
              id: i,
              selected: true,
              name: parts[0]?.trim() || `Student ${i + 1}`,
              roll: parts[1]?.trim() || '',
              topic: parts[2]?.trim() || form.subject,
              instructions: parts[3]?.trim() || ''
            };
          } else if (batchMode === 'project_assignment') {
            return {
              id: i,
              selected: true,
              name: parts[0]?.trim() || `Student ${i + 1}`,
              roll: parts[1]?.trim() || '',
              projectIdea: parts[2]?.trim() || `${form.subject} Project`
            };
          } else {
            return { id: i, selected: true, name: parts[0]?.trim() || `Student ${i + 1}`, roll: parts[1]?.trim() || '' };
          }
        });
        setBatchStudents(students);
        setBatchStep(3.5);
      } finally {
        setIsAnalyzingCSV(false);
      }
    };
    reader.readAsText(file);
  };

  const downloadCSVTemplate = () => {
    let csvContent = "";
    if (batchMode === 'professional_report') {
      csvContent = "Student Name,Roll Number,Topic,Custom Instructions\nJohn Doe,CS101,AI in Healthcare,Include recent 2024 statistics\nJane Smith,CS102,Blockchain Security,Focus on smart contract vulnerabilities";
    } else if (batchMode === 'project_assignment') {
      csvContent = "Student Name,Roll Number,Project Idea\nJohn Doe,CS101,Autonomous Drone Delivery System\nJane Smith,CS102,Smart Home IoT Network";
    } else {
      csvContent = "Student Name,Roll Number\nJohn Doe,CS101\nJane Smith,CS102";
    }
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AssignAI_Template_${batchMode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const startBatchGeneration = async () => {
    // Filter out unselected students
    const activeStudents = batchStudents.filter(s => s.selected !== false);

    if (!form.subject || !form.title || activeStudents.length === 0) {
      toast("Missing required details or no students selected", "error");
      return;
    }
    if (batchMode === 'question_paper' && extractedQuestions.length === 0) {
      toast("Missing extracted questions", "error");
      return;
    }

    setIsBatchGenerating(true);
    setBatchStep(4);
    setBatchLogs([
      `⚡ SYSTEM: V2 Neural Engine Initialized`,
      `🎯 TARGET: ${activeStudents.length} Students`,
      `⚙️ MODE: ${batchMode.replace('_', ' ').toUpperCase()}`,
      `🚀 Queueing High-Concurrency Batch Job...`
    ]);

    try {
      const res = await fetchSecure('/api/batch/queue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batchMode,
          form,
          activeStudents,
          extractedQuestions,
          includeImages,
          token: form.isAdmin ? localStorage.getItem('assignai_admin_token') : localStorage.getItem('assignai_token')
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to queue job');

      const jobId = data.jobId;
      setBatchLogs(l => [...l, `✅ Job Queued! ID: ${jobId}`, `⏳ Waiting for background AI workers...`]);

      const pollInterval = setInterval(async () => {
        try {
          const statusRes = await fetchSecure(`/api/batch/status?jobId=${jobId}`);
          const statusData = await statusRes.json();
          if (statusRes.ok && statusData.success) {
            setBatchProgress(statusData.progress.percentage);
            setBatchLogs(l => {
              const newLogs = [...l];
              // Prevent flooding logs with the same message
              const msg = `[Status] Processing: ${statusData.progress.completed}/${statusData.progress.total} students completed.`;
              if (newLogs[newLogs.length - 1] !== msg) {
                newLogs.push(msg);
              }
              return newLogs.slice(-15);
            });

            if (statusData.status === 'completed' && statusData.results) {
              clearInterval(pollInterval);
              setBatchLogs(l => [...l, `✅ All AI Generations Complete! Fetching results & compiling ZIP...`]);

              // Fetch paginated results
              let allResults = [...statusData.results];
              let hasMore = statusData.hasMore;
              let nextCursor = statusData.nextCursor;

              while (hasMore) {
                try {
                  const moreRes = await fetchSecure(`/api/batch/status?jobId=${jobId}&cursor=${nextCursor}&limit=10`);
                  const moreData = await moreRes.json();
                  if (moreRes.ok && moreData.success && moreData.results) {
                    allResults.push(...moreData.results);
                    hasMore = moreData.hasMore;
                    nextCursor = moreData.nextCursor;
                  } else {
                    break;
                  }
                } catch(e) {
                  console.error("Pagination fetch failed:", e);
                  break;
                }
              }

              // Extract results and transition to review step
              const parsedReports = [];
              for (const resultRaw of allResults) {
                if (!resultRaw) continue;
                try { 
                  const result = typeof resultRaw === 'string' ? JSON.parse(resultRaw) : resultRaw; 
                  if (result.student && result.answers) parsedReports.push(result);
                } catch (e) { 
                  console.error('[BatchGenerator] Polling fetch failed:', e);
                  continue; 
                }
              }
              
              setBatchReports(parsedReports);
              setIsBatchGenerating(false);
              setBatchStep(5);
              // Return early to transition to step 5
            }
          }
        } catch (err) {
          console.error("Polling error:", err);
        }
      }, 4000);

    } catch (err) {
      setBatchLogs(l => [...l, `⚠️ Job Initialization Error: ${err.message}`]);
      setBatchLogs(l => [...l, `🔄 Falling back to Client-Side Sequential Generation...`]);
      
      // Fallback to local sequential generation
      (async () => {
        try {
          const parsedReports = [];
          for (let i = 0; i < activeStudents.length; i++) {
            const student = activeStudents[i];
            setBatchLogs(l => {
              const newLogs = [...l, `[Local] Processing ${i+1}/${activeStudents.length}: ${student.name}`];
              return newLogs.slice(-15);
            });
            setBatchProgress(Math.round((i / activeStudents.length) * 100));
            
            let answers = [];
            if (batchMode === 'question_paper') {
              for (let j = 0; j < extractedQuestions.length; j++) {
                const q = extractedQuestions[j];
                const res = await fetchSecure('/api/copilot/batch-generate', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    mode: 'question_paper',
                    studentName: student.name,
                    studentRoll: student.roll,
                    subject: form.subject,
                    questionText: q.text
                  })
                });
                const rData = await res.json();
                let finalHtml = rData.success && rData.data ? rData.data : '<p><em>Failed</em></p>';
                
                try {
                  const vRes = await fetchSecure('/api/copilot/verify', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ draftHtml: finalHtml, topic: q.text, subject: form.subject })
                  });
                  const vData = await vRes.json();
                  if (vData.verifiedHtml) finalHtml = vData.verifiedHtml;
                } catch(e) {
                   console.error("Batch Verification Fallback failed", e);
                }
                answers.push({ ...q, num: j + 1, answerHTML: finalHtml, wizardMode: 'question_paper' });
              }
            } else {
              const res = await fetchSecure('/api/copilot/batch-generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  mode: batchMode,
                  studentName: student.name,
                  studentRoll: student.roll,
                  subject: form.subject,
                  topic: student.topic,
                  instructions: student.instructions,
                  projectIdea: student.projectIdea
                })
              });
              const rData = await res.json();
              answers.push({
                num: 1,
                text: batchMode === 'professional_report' ? student.topic : student.projectIdea,
                answerHTML: rData.success && rData.data ? rData.data : '<p><em>Failed</em></p>',
                wizardMode: batchMode
              });
            }
            
            parsedReports.push({ student, answers });
          }
          
          setBatchProgress(100);
          setBatchReports(parsedReports);
          setIsBatchGenerating(false);
          setBatchStep(5);
          setBatchLogs(l => [...l, `✅ All Local Generations Complete! Review Reports before finalizing.`]);
        } catch (localErr) {
          setBatchLogs(l => [...l, `❌ Local Fallback Error: ${localErr.message}`]);
          setIsBatchGenerating(false);
        }
      })();
    }
  };

  return {
    batchStep, setBatchStep,
    batchMode, setBatchMode,
    batchStudents, setBatchStudents,
    batchLogs, setBatchLogs,
    batchProgress, setBatchProgress,
    isBatchGenerating, setIsBatchGenerating,
    batchZipBlob, setBatchZipBlob,
    startBatchWizard,
    handleCSVUpload,
    downloadCSVTemplate,
    startBatchGeneration,
    batchReports, setBatchReports,
    compileBatchZip,
    isAnalyzingCSV
  };
}
