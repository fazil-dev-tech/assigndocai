import React, { useState } from 'react';
import { useBatchGenerator } from '@/hooks/useBatchGenerator';
import BatchWizard from './BatchWizard';
import { fetchSecure } from '@/utils/fetchSecure';
import { History, X, Clock, RefreshCw, Trash2, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import localforage from 'localforage';

export default function BatchWizardAdminWrapper({ toast, onReturn }) {
  const [form, setForm] = useState({
    title: '', subject: '', course: '', dept: '', inst: '', 
    professor: '', level: 'Undergraduate', tone: 'Academic', guidelines: '',
    isAdmin: true
  });
  
  const updateForm = (field, val) => setForm(f => ({ ...f, [field]: val }));
  
  const [docConfig, setDocConfig] = useState({});
  const [includeImages, setIncludeImages] = useState(true);
  const [extractedQuestions, setExtractedQuestions] = useState([]);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isExtracting, setIsExtracting] = useState(false);

  const parseQuestionsWithAI = async (rawText) => {
    toast('🤖 AI is perfectly structuring the document...', 'info');
    try {
      const res = await fetchSecure('/api/question-paper/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText })
      });
      const resData = await res.json();

      if (res.ok && resData.success && Array.isArray(resData.data) && resData.data.length > 0) {
        setExtractedQuestions(resData.data);
        toast(`✨ AI perfectly extracted ${resData.data.length} questions!`, 'success');
        return true;
      }
    } catch (err) {
      console.warn('AI parse error:', err?.message || JSON.stringify(err));
      toast('AI Parsing failed, falling back to simple extraction.', 'error');
    }
    return false;
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFile(file);
    setIsExtracting(true);
    toast('Reading file structure...', 'info');

    if (file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          if (!window.pdfjsLib) {
            toast('Loading PDF Engine...', 'info');
            const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.min.mjs');
            pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@6.0.227/legacy/build/pdf.worker.min.mjs`;
            window.pdfjsLib = pdfjsLib;
          }
          const pdf = await window.pdfjsLib.getDocument({ data: new Uint8Array(ev.target.result) }).promise;
          let extractedLines = [];
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();

            content.items.sort((a, b) => {
              if (Math.abs(a.transform[5] - b.transform[5]) > 5) return b.transform[5] - a.transform[5];
              return a.transform[4] - b.transform[4];
            });

            let currentLineY = null;
            let currentLineStr = '';
            content.items.forEach(item => {
              if (currentLineY === null) {
                currentLineY = item.transform[5];
                currentLineStr = item.str;
              } else if (Math.abs(currentLineY - item.transform[5]) <= 5) {
                currentLineStr += (currentLineStr.endsWith(' ') ? '' : ' ') + item.str.trim();
              } else {
                extractedLines.push(currentLineStr.trim());
                currentLineY = item.transform[5];
                currentLineStr = item.str;
              }
            });
            if (currentLineStr) extractedLines.push(currentLineStr.trim());
          }

          let rawText = extractedLines.filter(l => l.length > 0).join('\n');

          if (rawText.length < 50) { // Likely Scanned PDF
            toast('Running AI Vision OCR on scanned PDF...', 'info');
            if (!window.Tesseract) {
              window.Tesseract = await import('tesseract.js');
            }
            rawText = '';
            for (let i = 1; i <= pdf.numPages; i++) {
              const page = await pdf.getPage(i);
              const viewport = page.getViewport({ scale: 1.5 });
              const canvas = document.createElement('canvas');
              const context = canvas.getContext('2d');
              canvas.height = viewport.height;
              canvas.width = viewport.width;
              await page.render({ canvasContext: context, viewport }).promise;
              const result = await window.Tesseract.recognize(canvas, 'eng');
              rawText += result.data.text + '\n';
            }
          }

          const success = await parseQuestionsWithAI(rawText);
          if (!success) {
            const lines = rawText.split('\n').filter(l => l.trim().length > 15);
            setExtractedQuestions(lines.map((l, i) => ({ id: i, num: `Q${i+1}`, text: l })));
          }
        } catch (err) {
          toast('Failed to process PDF', 'error');
        } finally {
          setIsExtracting(false);
        }
      };
      reader.readAsArrayBuffer(file);
    } else if (file.type.startsWith('image/')) {
      toast('Running AI Vision OCR on image...', 'info');
      try {
        if (!window.Tesseract) {
          window.Tesseract = await import('tesseract.js');
        }
        const result = await window.Tesseract.recognize(file, 'eng');
        const rawText = result.data.text;
        
        const success = await parseQuestionsWithAI(rawText);
        if (!success) {
          const lines = rawText.split('\n').filter(l => l.trim().length > 15);
          setExtractedQuestions(lines.map((l, i) => ({ id: i, num: `Q${i+1}`, text: l })));
        }
      } catch (err) {
        toast('Failed to OCR Image', 'error');
      } finally {
        setIsExtracting(false);
      }
    } else {
      // Text file
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const rawText = ev.target.result;
          const success = await parseQuestionsWithAI(rawText);
          if (!success) {
            const lines = rawText.split('\n').filter(l => l.trim().length > 15);
            setExtractedQuestions(lines.map((l, i) => ({ id: i, num: `Q${i+1}`, text: l })));
          }
        } finally {
          setIsExtracting(false);
        }
      };
      reader.readAsText(file);
    }
  };

  const {
    batchStep, setBatchStep, batchMode, setBatchMode, batchStudents, setBatchStudents,
    batchLogs, setBatchLogs, batchProgress, setBatchProgress, isBatchGenerating, setIsBatchGenerating,
    batchZipBlob, setBatchZipBlob, startBatchWizard, handleCSVUpload, downloadCSVTemplate, startBatchGeneration, batchReports, setBatchReports, compileBatchZip, isAnalyzingCSV
  } = useBatchGenerator({ 
    toast, 
    setView: (view) => { if (view === 'dashboard') onReturn(); }, 
    user: { id: 'admin@system.local' }, 
    form, 
    extractedQuestions, 
    includeImages, 
    fetchSecure: async (url, options = {}) => {
      // Inject the admin token into the REAL fetchSecure
      const token = localStorage.getItem('assignai_admin_token') || '';
      return fetchSecure(url, {
        ...options,
        headers: {
          ...options?.headers,
          'Authorization': `Bearer ${token}`
        }
      });
    }
  });

  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyItems, setHistoryItems] = useState([]);

  const loadHistory = async () => {
    try {
      const items = (await localforage.getItem('admin_batch_history')) || [];
      setHistoryItems(items);
      setShowHistoryModal(true);
    } catch(e) {
      toast("Error loading local history", "error");
    }
  };

  const clearHistory = async () => {
    try {
      await localforage.removeItem('admin_batch_history');
      setHistoryItems([]);
      toast("Local history cleared", "info");
    } catch(e) {
      toast("Failed to clear history", "error");
    }
  };

  const restoreHistory = (item) => {
    setBatchMode(item.mode);
    setForm(f => ({ ...f, title: item.title, subject: item.subject }));
    setBatchReports(item.reports);
    setBatchStudents(item.reports.map(r => r.student));
    setBatchStep(5);
    setShowHistoryModal(false);
    toast(`Restored ${item.reports.length} reports from history!`, 'success');
  };

  const downloadHistory = async (item) => {
    setBatchMode(item.mode);
    setForm(f => ({ ...f, title: item.title, subject: item.subject }));
    setBatchReports(item.reports);
    setBatchStudents(item.reports.map(r => r.student));
    setBatchStep(6);
    setShowHistoryModal(false);
    toast(`Repackaging ZIP for ${item.title}...`, 'info');
    await compileBatchZip(item.reports, { ...form, title: item.title, subject: item.subject }, docConfig);
  };

  return (
    <div style={{ position: 'relative', zIndex: 10, padding: '2rem' }}>
      <style>{`
        @media (max-width: 768px) {
          .history-modal-content {
            padding: 1.5rem !important;
          }
          .history-modal-header {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 1rem !important;
          }
          .history-item-row {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 1rem !important;
          }
          .history-item-actions {
            width: 100% !important;
            display: flex !important;
            flex-direction: row !important;
            justify-content: flex-start !important;
            flex-wrap: wrap !important;
          }
        }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <button onClick={loadHistory} className="premium-button" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'rgba(255,255,255,0.9)', color: '#0f172a', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', fontWeight: 'bold' }}>
          <History size={18} /> View Local History
        </button>
      </div>

      <AnimatePresence>
        {showHistoryModal && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)' }}>
            <motion.div initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.95 }} style={{ background: '#fff', width: '90%', maxWidth: '600px', borderRadius: '24px', padding: '2rem', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', position: 'relative' }}>
              <button onClick={() => setShowHistoryModal(false)} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={24} />
              </button>
              <div className="history-modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingRight: '2.5rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
                  <Clock size={24} color="#e11d48" /> Batch History (Local)
                </h2>
                {historyItems.length > 0 && (
                  <button onClick={clearHistory} style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', padding: '6px 12px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>
                    <Trash2 size={16} /> Clear All
                  </button>
                )}
              </div>
              
              {historyItems.length === 0 ? (
                <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b', background: '#f8fafc', borderRadius: '12px' }}>
                  No batch history found on this device.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '400px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                  {historyItems.map((item, idx) => (
                    <div key={item.id || idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', transition: 'all 0.2s' }} className="hover-user-row history-item-row">
                      <div>
                        <div style={{ fontWeight: 'bold', color: '#0f172a', fontSize: '1.1rem' }}>{item.title}</div>
                        <div style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>{item.subject} • {item.studentsCount} Students</div>
                        <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '0.25rem' }}>{new Date(item.timestamp).toLocaleString()}</div>
                      </div>
                      <div className="history-item-actions" style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => downloadHistory(item)} className="btn btn-secondary hover-scale" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '8px', background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', cursor: 'pointer' }}>
                          <Download size={16} /> Download
                        </button>
                        <button onClick={() => restoreHistory(item)} className="btn btn-primary hover-scale" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '8px', background: '#e11d48', color: '#fff', border: 'none', cursor: 'pointer' }}>
                          <RefreshCw size={16} /> Restore
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <BatchWizard 
        view="batch-wizard"
        setView={(view) => { if (view === 'dashboard') onReturn(); }}
        form={form}
        updateForm={updateForm}
        batchStep={batchStep}
        setBatchStep={setBatchStep}
        batchMode={batchMode}
        setBatchMode={setBatchMode}
        docConfig={docConfig}
        setDocConfig={setDocConfig}
        includeImages={includeImages}
        setIncludeImages={setIncludeImages}
        toast={toast}
        handleFile={handleFile}
        isExtracting={isExtracting}
        extractedQuestions={extractedQuestions}
        setExtractedQuestions={setExtractedQuestions}
        uploadedFile={uploadedFile}
        handleCSVUpload={handleCSVUpload}
        downloadCSVTemplate={downloadCSVTemplate}
        batchStudents={batchStudents}
        setBatchStudents={setBatchStudents}
        startBatchGeneration={startBatchGeneration}
        isBatchGenerating={isBatchGenerating}
        batchProgress={batchProgress}
        batchLogs={batchLogs}
        batchZipBlob={batchZipBlob}
        batchReports={batchReports}
        setBatchReports={setBatchReports}
        compileBatchZip={compileBatchZip}
        isAnalyzingCSV={isAnalyzingCSV}
      />
    </div>
  );
}
