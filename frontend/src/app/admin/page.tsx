"use client";
import { useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const [aptQ, setAptQ] = useState('');
  const [aptOpts, setAptOpts] = useState('A|B|C|D');
  const [aptCorrect, setAptCorrect] = useState(0);
  const [hrQ, setHrQ] = useState('');

  const addAptitude = async () => {
    const options = aptOpts.split('|').map(s=>s.trim());
    await api.post('/api/admin/aptitude', { question: aptQ, options, correctOptionIndex: aptCorrect, category: 'General' }).then(()=>toast.success('Added')).catch(()=>toast.error('Failed'));
  };

  const addHr = async () => {
    await api.post('/api/admin/hr', { question: hrQ, tags: ['general'] }).then(()=>toast.success('Added')).catch(()=>toast.error('Failed'));
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Admin Panel</h2>
      <div className="bg-white p-4 rounded shadow space-y-2">
        <div className="font-medium">Add Aptitude Question</div>
        <input className="w-full border p-2 rounded" placeholder="Question" value={aptQ} onChange={e=>setAptQ(e.target.value)} />
        <input className="w-full border p-2 rounded" placeholder="Options (A|B|C|D)" value={aptOpts} onChange={e=>setAptOpts(e.target.value)} />
        <input type="number" className="w-full border p-2 rounded" placeholder="Correct index (0-based)" value={aptCorrect} onChange={e=>setAptCorrect(parseInt(e.target.value||'0'))} />
        <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={addAptitude}>Add</button>
      </div>
      <div className="bg-white p-4 rounded shadow space-y-2">
        <div className="font-medium">Add HR Question</div>
        <input className="w-full border p-2 rounded" placeholder="Question" value={hrQ} onChange={e=>setHrQ(e.target.value)} />
        <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={addHr}>Add</button>
      </div>
    </div>
  );
}