import React, { useState } from 'react';
import { useBatchGenerator } from '@/hooks/useBatchGenerator';
import BatchWizard from './BatchWizard';
import { fetchSecure } from '@/utils/fetchSecure';
import { History, X, Clock, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function BatchWizardAdminWrapper({ toast, onReturn }) {
  const [form, setForm] = useState({
    title: '', subject: '', course: '', dept: '', inst: '', 
    professor: '', level: 'Undergraduate', tone: 'Academic', guidelines: '',
    isAdmin: true
  });
  
  const updateForm = (field, val) => setForm(f => ({ ...f, [field]: val }));
  
  const [includeImages, setIncludeImages] = useState(true);
  const [extractedQuestions, setExtractedQuestions] = useState([]);
  const [uploadedFile, setUploadedFile] = useState(null);

  // Simplified handleFile for PDF questions extraction (mimicking the one in page.js)
  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFile(file);
    toast('Extracting questions from file...', 'info');
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const res = await fetch('/api/copilot/vision', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('assignai_admin_token') || ''}`
        },
        body: formData
      });
      
      if (!res.ok) throw new Error('Failed to extract questions');
      const data = await res.json();
      
      const qArray = data.text?.split('\n').filter(l => l.trim().length > 5).map((text, i) => ({
        id: Date.now() + i,
        num: `Q${i+1}`,
        text: text.trim()
      })) || [];
      
      setExtractedQuestions(qArray);
      toast(`Extracted ${qArray.length} questions`, 'success');
    } catch (err) {
      toast('Failed to extract questions. Ensure valid API key or try again.', 'error');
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

  const loadHistory = () => {
    try {
      const items = JSON.parse(localStorage.getItem('admin_batch_history') || '[]');
      setHistoryItems(items);
      setShowHistoryModal(true);
    } catch(e) {
      toast("Error loading local history", "error");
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

  return (
    <div style={{ position: 'relative', zIndex: 10, padding: '2rem' }}>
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
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0f172a', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={24} color="#e11d48" /> Batch History (Local)
              </h2>
              
              {historyItems.length === 0 ? (
                <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b', background: '#f8fafc', borderRadius: '12px' }}>
                  No batch history found on this device.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '400px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                  {historyItems.map((item, idx) => (
                    <div key={item.id || idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', transition: 'all 0.2s' }} className="hover-user-row">
                      <div>
                        <div style={{ fontWeight: 'bold', color: '#0f172a', fontSize: '1.1rem' }}>{item.title}</div>
                        <div style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>{item.subject} • {item.studentsCount} Students</div>
                        <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '0.25rem' }}>{new Date(item.timestamp).toLocaleString()}</div>
                      </div>
                      <button onClick={() => restoreHistory(item)} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '8px', background: '#e11d48', color: '#fff', border: 'none' }}>
                        <RefreshCw size={16} /> Restore
                      </button>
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
        includeImages={includeImages}
        setIncludeImages={setIncludeImages}
        toast={toast}
        handleFile={handleFile}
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
