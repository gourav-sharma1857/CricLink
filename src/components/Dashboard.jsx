import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { Plus, History, Activity } from 'lucide-react';

const Dashboard = ({ onStartNew, onResumeMatch }) => {
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    const fetchMatches = async () => {
      const q = query(
        collection(db, "matches"), 
        where("adminUid", "==", auth.currentUser.uid),
        orderBy("lastUpdated", "desc")
      );
      const querySnapshot = await getDocs(q);
      setMatches(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    fetchMatches();
  }, []);

  return (
    <div className="min-h-screen bg-[#0f172a] text-white p-6">
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-2xl font-black italic text-[#34d399] uppercase">CricLink</h1>
        <img src={auth.currentUser.photoURL} className="w-10 h-10 rounded-full border-2 border-[#34d399]" />
      </div>

      <button 
        onClick={onStartNew}
        className="w-full bg-[#34d399] text-[#0f172a] h-20 rounded-[24px] font-black uppercase flex items-center justify-center gap-3 shadow-lg shadow-emerald-500/20 mb-10"
      >
        <Plus size={24} /> Start New Match
      </button>

      <h2 className="text-slate-500 font-black uppercase text-xs tracking-widest mb-4 flex items-center gap-2">
        <History size={14} /> Recent Matches
      </h2>

      <div className="space-y-4">
        {matches.map(match => (
          <div 
            key={match.id} 
            onClick={() => onResumeMatch(match)}
            className="bg-[#1e293b] p-5 rounded-3xl border border-slate-800 flex justify-between items-center hover:border-[#34d399] transition-all cursor-pointer"
          >
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase">{match.teamA} vs {match.teamB}</p>
              <p className="text-xl font-black">{match.score}/{match.wickets}</p>
            </div>
            <Activity className="text-[#34d399] opacity-50" size={20} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;