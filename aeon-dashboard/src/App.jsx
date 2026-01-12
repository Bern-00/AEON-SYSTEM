import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Clock, Activity, Cpu, Globe, Lock, LogOut, User } from 'lucide-react';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
function App() {
  const [session, setSession] = useState(null);
  const [data, setData] = useState([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Vérifie si l'utilisateur est déjà connecté
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user.email === 'waddlybernlouisjean@gmail.com') setIsAdmin(true); // Ton email admin
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) fetchStats();
  }, [session]);

  async function fetchStats() {
    // Si tu es admin, tu vois tout. Sinon, Supabase RLS filtre automatiquement pour toi.
    const { data: calls } = await supabase.from('calls').select('*').order('created_at', { ascending: false });
    setData(calls || []);
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) alert(error.message);
  };

  const handleLogout = () => supabase.auth.signOut();

  // --- INTERFACE DE CONNEXION ---
  if (!session) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center font-mono p-4">
        <div className="bg-slate-900/50 border border-emerald-500/20 p-8 rounded-sm max-w-md w-full backdrop-blur-xl shadow-2xl">
          <div className="text-center mb-10">
            <h1 className="text-2xl font-black text-white tracking-[0.3em] uppercase">AEON<span className="text-emerald-500">_</span>ACCESS</h1>
            <p className="text-[9px] text-slate-500 tracking-widest mt-2 uppercase">Neural Identity Verification</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="text-[10px] text-emerald-500/50 uppercase tracking-widest mb-2 block">Personnel ID (Email)</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-3 text-white focus:border-emerald-500 outline-none transition-all" required />
            </div>
            <div>
              <label className="text-[10px] text-emerald-500/50 uppercase tracking-widest mb-2 block">Security Cipher (Password)</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-3 text-white focus:border-emerald-500 outline-none transition-all" required />
            </div>
            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white p-4 text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-3 group">
              <Lock size={14} className="group-hover:rotate-12 transition-transform" /> Initialize Session
            </button>
          </form>
          <p className="text-[9px] text-slate-700 mt-8 text-center uppercase tracking-widest">Designed by Bern-Waddly Louis Jean</p>
        </div>
      </div>
    );
  }

  // --- INTERFACE DASHBOARD (Après connexion) ---
  const totalMinutes = data.reduce((acc, curr) => acc + curr.duration_minutes, 0).toFixed(2);

  return (
    <div className="min-h-screen p-4 md:p-10 bg-[#020617] text-white font-mono">
      {/* TOP NAV MODIFIÉE */}
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center border-b border-emerald-500/20 pb-8 mb-10">
        <div>
          <h1 className="text-3xl font-black tracking-widest uppercase italic">AEON<span className="text-emerald-500">_</span>{isAdmin ? 'OVERSEER' : 'NODE'}</h1>
          <div className="flex items-center gap-2 mt-2">
            <User size={12} className="text-emerald-500" />
            <span className="text-[10px] text-slate-400 uppercase tracking-widest">{session.user.email}</span>
            {isAdmin && <span className="text-[8px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full uppercase ml-2">Root Admin</span>}
          </div>
        </div>
        <div className="flex gap-6 mt-6 md:mt-0 items-center">
          <button onClick={handleLogout} className="text-[10px] border border-slate-800 px-4 py-2 hover:bg-red-500/10 hover:border-red-500/50 transition-all uppercase tracking-widest flex items-center gap-2">
            <LogOut size={12} /> Terminate
          </button>
        </div>
      </div>

      {/* STATS & TABLE (Le même que tu avais, ça ne change pas) */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-sm shadow-xl">
          <Clock className="text-emerald-500 mb-4" size={20} />
          <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Time Distribution</p>
          <h2 className="text-4xl font-light italic">{totalMinutes} <span className="text-sm not-italic opacity-30 italic">MIN</span></h2>
        </div>
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-sm shadow-xl">
          <Activity className="text-emerald-500 mb-4" size={20} />
          <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Network Activity</p>
          <h2 className="text-4xl font-light italic">{data.length} <span className="text-sm not-italic opacity-30 uppercase italic">Logs</span></h2>
        </div>
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-sm text-emerald-500 shadow-xl">
           <Globe className="mb-4" size={20} />
           <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Node Identity</p>
           <h2 className="text-xl font-bold uppercase tracking-tighter">Verified Sync</h2>
        </div>
      </div>

      <div className="max-w-6xl mx-auto bg-slate-900/20 border border-slate-800 rounded-sm overflow-hidden mb-24 backdrop-blur-md">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950/50 text-[10px] text-slate-500 uppercase tracking-[0.2em] border-b border-slate-800">
              <th className="p-4">Sync Timestamp</th>
              <th className="p-4">Source Node</th>
              {isAdmin && <th className="p-4">User</th>}
              <th className="p-4 text-right">Duration</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {data.map((call) => (
              <tr key={call.id} className="border-b border-slate-800/50 hover:bg-emerald-500/5 transition-all group">
                <td className="p-4 text-slate-400 font-light group-hover:text-emerald-500 transition-colors">
                  {new Date(call.created_at).toLocaleDateString()} <span className="opacity-20 mx-2">|</span> {call.start_time}
                </td>
                <td className="p-4 uppercase text-[10px] font-bold text-slate-500 tracking-widest">{call.pc_name}</td>
                {isAdmin && <td className="p-4 text-[10px] text-emerald-500/50">{call.user_id.substring(0,8)}...</td>}
                <td className="p-4 text-right font-bold text-emerald-400 italic">{call.duration_minutes}m</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* FOOTER INAMOVIBLE - DESIGN BY BERN-WADDLY LOUIS JEAN */}
      <footer className="fixed bottom-0 left-0 w-full bg-[#020617] border-t border-emerald-500/10 p-4 flex flex-col md:flex-row justify-between items-center gap-4 z-50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Cpu size={14} className="text-emerald-500" />
          <span className="text-[9px] uppercase tracking-[0.3em] text-slate-500 italic">AEON Core Operating System // Multi-User Mode</span>
        </div>
        <div className="text-[10px] uppercase tracking-[0.2em]">
          <span className="text-slate-600 italic uppercase">Secure Architecture by</span>
          <span className="ml-2 text-white font-black border-b border-emerald-500 pb-0.5 whitespace-nowrap">
            Bern-Waddly Louis Jean
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;