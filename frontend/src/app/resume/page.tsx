"use client";
import { useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function ResumePage() {
  const [file, setFile] = useState<File|null>(null);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState<any>(null);

  const submit = async () => {
    if (!file) return toast.error('Select a file');
    const form = new FormData();
    form.append('file', file);
    form.append('jobTitle', jobTitle);
    form.append('jobDescription', jobDescription);
    try {
      const { data } = await api.post('/api/resume/analyze', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResult(data);
    } catch (e: any) {
      toast.error(e?.response?.data?.error || 'Failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded shadow space-y-3">
        <input type="file" accept=".pdf,.doc,.docx" onChange={(e)=>setFile(e.target.files?.[0]||null)} />
        <input className="w-full border p-2 rounded" placeholder="Job Title" value={jobTitle} onChange={e=>setJobTitle(e.target.value)} />
        <textarea className="w-full border p-2 rounded" placeholder="Paste Job Description (optional)" rows={5} value={jobDescription} onChange={e=>setJobDescription(e.target.value)} />
        <button className="bg-blue-600 text-white px-4 py-2 rounded" onClick={submit}>Analyze</button>
      </div>
      {result && (
        <div className="bg-white p-4 rounded shadow">
          <div className="text-xl font-semibold mb-2">ATS Score: {result.score}/100</div>
          <div>
            <div className="font-medium">Suggestions</div>
            <ul className="list-disc ml-6">
              {result.suggestions?.map((s: string, i: number)=>(<li key={i}>{s}</li>))}
            </ul>
          </div>
          {result.keywordsMatched?.length>0 && (
            <div className="mt-3">
              <div className="font-medium">Matched Keywords</div>
              <div className="flex flex-wrap gap-2 mt-1">
                {result.keywordsMatched.map((k: string, i: number)=>(<span key={i} className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">{k}</span>))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}