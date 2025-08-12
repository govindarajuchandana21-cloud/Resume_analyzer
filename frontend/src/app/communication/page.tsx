"use client";
import { useEffect, useRef, useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function CommunicationPage() {
  const [recording, setRecording] = useState(false);
  const [mediaUrl, setMediaUrl] = useState<string|null>(null);
  const [mode, setMode] = useState<'AUDIO'|'VIDEO'>('AUDIO');
  const [question, setQuestion] = useState('Describe a challenging project you worked on.');
  const mediaRecorderRef = useRef<MediaRecorder|null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const videoRef = useRef<HTMLVideoElement|null>(null);

  useEffect(()=>{
    return ()=>{ if (mediaUrl) URL.revokeObjectURL(mediaUrl); };
  },[mediaUrl]);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: mode==='VIDEO' });
      if (videoRef.current && mode==='VIDEO') videoRef.current.srcObject = stream;
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      chunksRef.current = [];
      mr.ondataavailable = (e)=>{ if (e.data.size>0) chunksRef.current.push(e.data); };
      mr.onstop = ()=>{
        const blob = new Blob(chunksRef.current, { type: mode==='VIDEO'?'video/webm':'audio/webm' });
        const url = URL.createObjectURL(blob);
        setMediaUrl(url);
        stream.getTracks().forEach(t=>t.stop());
      };
      mr.start();
      setRecording(true);
    } catch (e) {
      toast.error('Cannot access media devices');
    }
  };

  const stop = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const save = async () => {
    await api.post('/api/communication/save', { mode, questionPrompt: question, mediaUrl, transcript: '', sentiment: null });
    toast.success('Saved');
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Communication Practice</h2>
      <textarea className="w-full border p-2 rounded" value={question} onChange={e=>setQuestion(e.target.value)} />
      <div className="flex items-center gap-2">
        <select className="border p-2 rounded" value={mode} onChange={e=>setMode(e.target.value as any)}>
          <option value="AUDIO">Audio</option>
          <option value="VIDEO">Video</option>
        </select>
        {!recording ? (
          <button className="bg-blue-600 text-white px-4 py-2 rounded" onClick={start}>Start</button>
        ) : (
          <button className="bg-red-600 text-white px-4 py-2 rounded" onClick={stop}>Stop</button>
        )}
        <button className="bg-green-600 text-white px-4 py-2 rounded" onClick={save} disabled={!mediaUrl}>Save</button>
      </div>
      {mode==='VIDEO' && <video ref={videoRef} autoPlay className="w-full max-w-lg rounded" />}
      {mediaUrl && (
        mode==='VIDEO' ? <video controls src={mediaUrl} className="w-full max-w-lg rounded"/> : <audio controls src={mediaUrl} />
      )}
    </div>
  );
}