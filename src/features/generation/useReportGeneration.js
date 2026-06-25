import { useState } from 'react';

export function useReportGeneration(askAI) {
  const [generating, setGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState(0);
  const [genLogs, setGenLogs] = useState([]);
  const [streamPreview, setStreamPreview] = useState('');
  const [report, setReport] = useState(null);

  const startGeneration = async (questionsData, formState) => {
    setGenerating(true);
    setGenProgress(10);
    setGenLogs(['Starting Generation Pipeline...']);
    setStreamPreview('');

    // Logic decoupled from UI
    try {
      let finalAnswers = [];
      const questionsToProcess = questionsData.extractedQuestions || questionsData;

      for (let i = 0; i < questionsToProcess.length; i++) {
        const q = questionsToProcess[i];
        setGenLogs(prev => [...prev, `Drafting Section ${i + 1}...`]);
        setGenProgress(20 + Math.floor((i / questionsToProcess.length) * 70));

        const prompt = `Write academic content for: ${q.text}`;
        
        // Mock streaming UI updates
        setStreamPreview(`Generating ${q.text}...`);
        const resultHTML = await askAI(prompt);

        finalAnswers.push({
          unit: q.unit || 'General',
          num: q.num || i + 1,
          text: q.text,
          answerHTML: resultHTML
        });
      }

      setReport({
        reportData: formState,
        answers: finalAnswers
      });
      
      setGenProgress(100);
      setGenLogs(prev => [...prev, 'Generation Complete!']);
    } catch (err) {
      setGenLogs(prev => [...prev, `Error: ${err.message}`]);
    } finally {
      setGenerating(false);
    }
  };

  return { generating, genProgress, genLogs, streamPreview, report, setReport, startGeneration };
}
