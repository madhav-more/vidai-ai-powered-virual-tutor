import api from '../lib/api';
import { useState } from 'react';

export default function Admin(){
  const [payload, setPayload] = useState('{\n  "subject": "Science",\n  "classLevel": 6,\n  "chapter": "Food: Where Does It Come From?",\n  "content": {"title": "..", "text": "..", "keyPoints": []}\n}');
  const [qz, setQz] = useState('{\n  "subject": "Science",\n  "classLevel": 6,\n  "chapter": "Food: Where Does It Come From?",\n  "questions": [{"q":"..","options":["a","b","c","d"],"answer":0,"explanation":".."}]\n}');
  const [msg, setMsg] = useState('');

  async function upsertLesson(){
    try{
      const { data } = await api.post('/api/admin/lesson', JSON.parse(payload));
      setMsg('Lesson saved: '+ data._id);
    }catch(e){ setMsg(e.response?.data?.error || e.message); }
  }
  async function upsertQuiz(){
    try{
      const { data } = await api.post('/api/admin/quiz', JSON.parse(qz));
      setMsg('Quiz saved: '+ data._id);
    }catch(e){ setMsg(e.response?.data?.error || e.message); }
  }

  return (
    <main className="max-w-5xl mx-auto px-6 py-6 space-y-4">
      <div className="glass p-4">
        <h3 className="font-semibold text-xl">Admin Panel</h3>
        <p className="text-white/70 text-sm">Manage lessons and quizzes (admin role required).</p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="glass p-4 space-y-2">
          <h4 className="font-semibold">Upsert Lesson</h4>
          <textarea className="w-full min-h-60 bg-black/40 border border-white/10 rounded p-3" value={payload} onChange={(e)=>setPayload(e.target.value)} />
          <button onClick={upsertLesson} className="px-4 py-2 rounded bg-primary">Save Lesson</button>
        </div>
        <div className="glass p-4 space-y-2">
          <h4 className="font-semibold">Upsert Quiz</h4>
          <textarea className="w-full min-h-60 bg-black/40 border border-white/10 rounded p-3" value={qz} onChange={(e)=>setQz(e.target.value)} />
          <button onClick={upsertQuiz} className="px-4 py-2 rounded bg-white/10">Save Quiz</button>
        </div>
      </div>
      {msg && <p className="text-white/80">{msg}</p>}
    </main>
  );
}
