"use client";
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function DashboardPage() {
  const [ats, setAts] = useState<any[]>([]);

  useEffect(()=>{
    api.get('/api/resume/history').then(({data})=>setAts(data)).catch(()=>{});
  },[]);

  const data = ats.map((r:any, idx:number)=>({ name: `Run ${idx+1}`, score: r.atsScore }));

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Dashboard</h2>
      <div className="bg-white p-4 rounded shadow">
        <div className="font-medium mb-2">ATS Score Trend</div>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <LineChart data={data}>
              <Line type="monotone" dataKey="score" stroke="#3b82f6" />
              <CartesianGrid stroke="#ccc" strokeDasharray="5 5" />
              <XAxis dataKey="name" />
              <YAxis domain={[0,100]} />
              <Tooltip />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}