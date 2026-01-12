import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Clock, Activity, Cpu, Globe, Lock, LogOut, User } from 'lucide-react';

// Configuration
const URL_DB = import.meta.env.VITE_SUPABASE_URL;
const KEY_DB = import.meta.env.VITE_SUPABASE_ANON_KEY;
const aeon = createClient(URL_DB, KEY_DB);

export default function App() {
  const [session, setSession] = useState(null);
  const [calls, setCalls] = useState([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  // 1. Gestion de la connexion
  useEffect(() => {
    aeon.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user?.email === 'waddlybernlouisjean@gmail.com') setIsAdmin(true);
    });

    const { data: authListener } = aeon.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
      if (currentSession?.user?.email === 'waddlybernlouisjean@gmail.com') setIsAdmin(true);
      else setIsAdmin(false);
    });

    return () => authListener.subscription.unsubscribe();
  }, []);

  // 2. Récupération des données (SANS BOUCLE)
  useEffect(() => {
    if (!session) return;

    // Fonction interne pour éviter les problèmes de dépendances
    const loadData = async () => {
      const { data: result, error } = await aeon
        .from('calls')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (!error && result) setCalls(result);
    };

    loadData();

    // Abonnement temps réel
    const channel = aeon
      .channel('aeon_realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'calls' }, () => {
        loadData();
      })
      .subscribe();

    return () => aeon.removeChannel(channel);
  }, [session]); // Ne se relance QUE si la session change

  const handleLogin = async (e) => {
    e.preventDefault();
    const { error } = await aeon.auth.signInWithPassword({ email, password });
    if (error) alert("Accès refusé : " + error.message);
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center font-mono p-4 text-white">
        <div className="bg-slate-900/50 border border-emerald-500/20 p-8 rounded-sm max-w-md w-full backdrop-blur-xl shadow-2xl">
          <h1 className="text-2xl font-black text-center mb-8 uppercase italic tracking-widest">AEON<span className="text-emerald-500">_</span>ACCESS</h1>
          <form onSubmit={handleLogin} className="space-y-6">
            <input type="email" placeholder="Personnel ID" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-3 outline-none focus:border-emerald-500" required />
            <input type="password" placeholder="Security Cipher" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-3 outline-none focus:border-emerald-500" required />
            <button type="submit" className="w-full bg-emerald-600 p-4 text-xs font-bold uppercase tracking-widest hover:bg-emerald-500 transition-all flex items-center justify-center gap-2">
              <Lock size={14} /> Initialize Session
            </button>
          </form>
          <p className="text-[9px] text-slate-700 mt-8 text-center uppercase tracking-widest">Architecture by Bern-Waddly Louis Jean</p>
        </div>
      </div>
    );
  }

  const totalTime = calls.reduce((acc, c) => acc + c.duration_minutes, 0).toFixed(2);

  return (
    <div className="min-h-screen p-4 md:p-10 bg-[#020617] text-white font-mono">
      {/* HEADER */}
      <header className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center border-b border-emerald-500/20 pb-8 mb-10">
        <div className="text-left">
          <h1 className="text-3xl font-black uppercase italic">AEON<span className="text-emerald-500">_</span>{isAdmin ? 'OVERSEER' : 'NODE'}</h1>
          <p className="text-[10px] text-slate-400 mt-2 uppercase flex items-center gap-2">
            <User size={12} className="text-emerald-500" /> {session.user.email} 
            {isAdmin && <span className="text-emerald-400 font-bold border border-emerald-500/30 px-2 rounded-full text-[8px]">ROOT</span>}
          </p>
        </div>
        <button onClick={() => aeon.auth.signOut()} className="mt-6 md:mt-0 text-[10px] border border-slate-800 px-4 py-2 hover:border-red-500 transition-all uppercase flex items-center gap-2">
          <LogOut size={12} /> Terminate Session
        </button>
      </header>

      {/* STATS */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-sm text-left">
          <Clock className="text-emerald-500 mb-4" />
          <p className="text-[10px] text-slate-500 uppercase mb-1">Time Distribution</p>
          <h2 className="text-4xl font-light italic">{totalTime} MIN</h2>
        </div>
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-sm text-left">
          <Activity className="text-emerald-500 mb-4" />
          <p className="text-[10px] text-slate-500 uppercase mb-1">Network Activity</p>
          <h2 className="text-4xl font-light italic">{calls.length} LOGS</h2>
        </div>
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-sm text-emerald-500 text-left">
           <Globe className="mb-4 text-emerald-500" />
           <p className="text-[10px] text-slate-500 uppercase mb-1">Status</p>
           <h2 className="text-xl font-bold uppercase animate-pulse text-white font-bold tracking-tighter">Verified Sync</h2>
        </div>
      </div>

      {/* TABLE */}
      <div className="max-w-6xl mx-auto bg-slate-900/20 border border-slate-800 rounded-sm overflow-hidden mb-24 backdrop-blur-md">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950/50 text-[10px] text-slate-500 uppercase border-b border-slate-800">
              <th className="p-4">Timestamp</th>
              <th className="p-4">Source Node</th>
              {isAdmin && <th className="p-4 font-bold">User</th>}
              <th className="p-4 text-right">Duration</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {calls.map((c) => (
              <tr key={c.id} className="border-b border-slate-800/50 hover:bg-emerald-500/5 transition-all">
                <td className="p-4 text-slate-400">{new Date(c.created_at).toLocaleDateString()} | {c.start_time}</td>
                <td className="p-4 uppercase text-[10px] font-bold text-slate-500">{c.pc_name}</td>
                {isAdmin && <td className="p-4 text-[10px] text-emerald-500/40">{c.user_id?.substring(0,8)}</td>}
                <td className="p-4 text-right font-bold text-emerald-400 italic font-bold">{c.duration_minutes}m</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <footer className="fixed bottom-0 left-0 w-full bg-[#020617] border-t border-emerald-500/10 p-4 flex justify-between items-center z-50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Cpu size={14} className="text-emerald-500" />
          <span className="text-[9px] uppercase tracking-[0.3em] text-slate-500 italic font-bold">AEON Core Operating System</span>
        </div>
        <div className="text-[10px] uppercase tracking-[0.2em]">
          <span className="text-slate-600 italic uppercase">Architecture by</span>
          <span className="ml-2 text-white font-black border-b border-emerald-500 pb-0.5">Bern-Waddly Louis Jean</span>
        </div>
      </footer>
    </div>
  );
}