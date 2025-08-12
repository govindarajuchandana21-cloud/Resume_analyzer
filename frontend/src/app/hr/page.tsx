"use client";
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function HRPage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string,string>>({});

  useEffect(()=>{
    api.get('/api/hr/questions').then(({data})=>setQuestions(data)).catch(()=>toast.error('Failed to load'));
  },[]);

  const save = async (id: string) => {
    await api.post('/api/hr/answer', { questionId: id, answerText: answers[id] }).then(()=>toast.success('Saved')).catch(()=>toast.error('Failed'));
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">HR Round</h2>
      {questions.map(q=> (
        <div key={q.id} className="bg-white p-4 rounded shadow">
          <div className="font-medium">{q.question}</div>
          <textarea className="w-full border p-2 rounded mt-2" rows={4} value={answers[q.id]||''} onChange={e=>setAnswers({...answers, [q.id]: e.target.value})} />
          <div className="mt-2">
            <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={()=>save(q.id)}>Save</button>
          </div>
        </div>
      ))}
    </div>
  );
}