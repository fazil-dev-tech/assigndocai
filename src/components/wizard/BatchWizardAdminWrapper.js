import React, { useState } from 'react';
import { useBatchGenerator } from '@/hooks/useBatchGenerator';
import BatchWizard from './BatchWizard';
import { fetchSecure } from '@/utils/fetchSecure';

export default function BatchWizardAdminWrapper({ toast, onReturn }) {
  const [form, setForm] = useState({
    title: '', subject: '', course: '', dept: '', inst: '', isAdmin: true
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
    batchZipBlob, setBatchZipBlob, startBatchWizard, handleCSVUpload, downloadCSVTemplate, startBatchGeneration, batchReports, setBatchReports, compileBatchZip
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

  return (
    <div style={{ position: 'relative', zIndex: 10, padding: '2rem' }}>
      <BatchWizard 
        batchStep={batchStep}
        setBatchStep={setBatchStep}
        batchMode={batchMode}
        setBatchMode={setBatchMode}
        form={form}
        updateForm={updateForm}
        includeImages={includeImages}
        setIncludeImages={setIncludeImages}
        setView={(view) => { if (view === 'dashboard') onReturn(); }}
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
      />
    </div>
  );
}
