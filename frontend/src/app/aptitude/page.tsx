"use client";
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function AptitudePage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(600);

  useEffect(()=>{
    api.get('/api/aptitude/questions').then(({data})=>setQuestions(data)).catch(()=>toast.error('Failed to load questions'));
  },[]);

  useEffect(()=>{
    const t = setInterval(()=>setTimeLeft(s=>Math.max(0,s-1)), 1000);
    return ()=>clearInterval(t);
  },[]);

  const submitAll = async () => {
    for (const q of questions) {
      const idx = answers[q.id];
      if (idx === undefined) continue;
      await api.post('/api/aptitude/submit', { questionId: q.id, selectedIndex: idx, timeTakenSec: 30 }).catch(()=>{});
    }
    toast.success('Submitted answers');
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Aptitude Round</h2>
        <div className={`px-3 py-1 rounded ${timeLeft<60?'bg-red-100 text-red-700':'bg-gray-200'}`}>Time left: {timeLeft}s</div>
      </div>
      {questions.map((q)=> (
        <div key={q.id} className="bg-white p-4 rounded shadow">
          <div className="font-medium mb-2">{q.category}: {q.question}</div>
          <div className="space-y-2">
            {q.options.map((opt: string, idx: number)=> (
              <label key={idx} className="flex items-center gap-2">
                <input type="radio" name={q.id} checked={answers[q.id]===idx} onChange={()=>setAnswers({...answers, [q.id]: idx})} />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        </div>
      ))}
      <button className="bg-blue-600 text-white px-4 py-2 rounded" onClick={submitAll}>Submit</button>
    </div>
  );
}