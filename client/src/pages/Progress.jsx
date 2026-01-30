import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis, ResponsiveContainer } from 'recharts';

export default function Progress(){
  const [data, setData] = useState([]);

  useEffect(()=>{
    (async ()=>{
      const { data } = await api.get('/api/progress');
      const rows = data.progress || [];
      const points = rows.flatMap(r => (r.scores||[]).map(s=> ({
        name: `${r.subject} ${r.chapter}`,
        score: s.score,
        total: s.total
      })));
      setData(points);
    })();
  },[]);

  return (
    <main className="max-w-5xl mx-auto px-6 py-6 space-y-4">
      <div className="glass p-4">
        <h3 className="font-semibold text-xl mb-3">Progress Tracker</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6C63FF" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#6C63FF" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" hide/>
              <YAxis domain={[0, (dataMax) => Math.max(1, dataMax)]}/>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20"/>
              <Tooltip contentStyle={{ background: 'rgba(0,0,0,0.7)', border: '1px solid #ffffff20' }}/>
              <Area type="monotone" dataKey={(d)=> d.score} stroke="#6C63FF" fillOpacity={1} fill="url(#colorScore)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </main>
  );
}
