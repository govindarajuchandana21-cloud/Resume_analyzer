"use client";
import { useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function AuthPage() {
  const [mode, setMode] = useState<'login'|'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const submit = async () => {
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const payload: any = { email, password };
      if (mode === 'signup') payload.name = name;
      const { data } = await api.post(endpoint, payload);
      localStorage.setItem('token', data.token);
      toast.success('Authenticated');
    } catch (e: any) {
      toast.error(e?.response?.data?.error || 'Failed');
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <div className="flex gap-2 mb-4">
        <button className={`px-3 py-1 rounded ${mode==='login'?'bg-blue-600 text-white':'bg-gray-200'}`} onClick={()=>setMode('login')}>Login</button>
        <button className={`px-3 py-1 rounded ${mode==='signup'?'bg-blue-600 text-white':'bg-gray-200'}`} onClick={()=>setMode('signup')}>Signup</button>
      </div>
      {mode==='signup' && (
        <input className="w-full mb-2 border p-2 rounded" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
      )}
      <input className="w-full mb-2 border p-2 rounded" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input className="w-full mb-4 border p-2 rounded" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button className="w-full bg-blue-600 text-white py-2 rounded" onClick={submit}>{mode==='login'?'Login':'Create Account'}</button>
    </div>
  );
}