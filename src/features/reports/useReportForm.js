import { useState } from 'react';

export function useReportForm() {
  const [form, setForm] = useState({
    title: '',
    subject: '',
    headerLeft: '',
    headerRight: '',
    footerLeft: '',
    footerRight: '',
    year: '2025-26',
    fontFamily: 'Times New Roman',
    layoutDensity: 'standard',
    students: [{ name: '', roll: '' }],
    wizardMode: 'professional_report',
    includeCover: true,
    includeTOC: false
  });

  const [extractedQuestions, setExtractedQuestions] = useState(null);

  const updateForm = (updates) => {
    setForm(prev => ({ ...prev, ...updates }));
  };

  return { form, setForm, updateForm, extractedQuestions, setExtractedQuestions };
}
