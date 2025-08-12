"use client";
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import Editor from '@monaco-editor/react';
import toast from 'react-hot-toast';

export default function TechnicalPage() {
  const [challenges, setChallenges] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [result, setResult] = useState<any>(null);

  useEffect(()=>{
    api.get('/api/technical/challenges').then(({data})=>setChallenges(data)).catch(()=>toast.error('Failed to load'));
  },[]);

  const pick = (c: any) => {
    setSelected(c);
    const starter = c.starterCode?.js || '';
    setCode(starter);
  };

  const submit = async () => {
    try {
      const { data } = await api.post('/api/technical/submit', { questionId: selected.id, language, code });
      setResult(data);
    } catch (e:any) {
      toast.error(e?.response?.data?.error || 'Failed');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-1 space-y-2">
        <h2 className="text-xl font-semibold">Challenges</h2>
        {challenges.map(c=>(
          <button key={c.id} className={`w-full text-left p-3 rounded border ${selected?.id===c.id?'bg-blue-50 border-blue-300':'bg-white'}`} onClick={()=>pick(c)}>
            <div className="font-medium">{c.title}</div>
            <div className="text-sm text-gray-600">{c.difficulty}</div>
          </button>
        ))}
      </div>
      <div className="lg:col-span-2 space-y-3">
        {selected ? (
          <>
            <div className="bg-white p-3 rounded shadow">
              <div className="font-semibold">{selected.title}</div>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{selected.prompt}</p>
            </div>
            <div className="flex items-center gap-2">
              <select className="border p-2 rounded" value={language} onChange={e=>setLanguage(e.target.value)}>
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
              </select>
              <button className="bg-blue-600 text-white px-4 py-2 rounded" onClick={submit}>Run & Submit</button>
            </div>
            <Editor height="400px" language={language==='javascript'?'javascript':language} value={code} onChange={(v)=>setCode(v||'')} theme="vs-dark"/>
            {result && (
              <div className="bg-white p-3 rounded shadow">
                <div className="font-medium">Verdict: {result.verdict}</div>
                <div className="text-sm">Score: {result.score}</div>
              </div>
            )}
          </>
        ) : (
          <div className="text-gray-600">Select a challenge</div>
        )}
      </div>
    </div>
  );
}