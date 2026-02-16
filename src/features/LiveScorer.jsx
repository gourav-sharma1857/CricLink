import React, { useState, useEffect } from 'react';
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, onSnapshot, getDoc } from "firebase/firestore";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "firebase/auth";
import { Undo2, UserPlus, ShieldAlert, X, LogOut, Play, Trophy } from 'lucide-react';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

const LiveScorer = () => {
  // --- AUTH STATE ---
  const [user, setUser] = useState(null);
  
  // --- CORE GAME STATE ---
  const [matchId, setMatchId] = useState(null);
  const [isMatchStarted, setIsMatchStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [wickets, setWickets] = useState(0);
  const [balls, setBalls] = useState(0);
  const [timeline, setTimeline] = useState([]);
  const [freeHit, setFreeHit] = useState(false);
  const [currentBatters, setCurrentBatters] = useState([
    { name: 'Batter 1', runs: 0, balls: 0, onStrike: true },
    { name: 'Batter 2', runs: 0, balls: 0, onStrike: false },
  ]);
  const [currentBowler, setCurrentBowler] = useState({ name: 'Bowler' });
  const [matchSettings, setMatchSettings] = useState({ teamA: '', teamB: '', totalOvers: 5 });
  const [modal, setModal] = useState(null);
  const [history, setHistory] = useState([]);

  // --- AUTH OBSERVER ---
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  // --- FIREBASE SYNC ---
  const pushToCloud = async (stateUpdate) => {
    if (!matchId || !user) return;
    try {
      await setDoc(doc(db, "matches", matchId), {
        ...stateUpdate,
        lastUpdated: new Date(),
        adminUid: user.uid
      }, { merge: true });
    } catch (e) { console.error("Cloud Sync Error", e); }
  };

  // --- ACTIONS ---
  const handleAction = (runs, type = 'legal') => {
    const snapshot = { score, wickets, balls, timeline, freeHit, currentBatters, currentBowler };
    setHistory([...history, snapshot]);

    let isExtra = type !== 'legal';
    let newScore = score + runs + (isExtra ? 1 : 0);
    let newTimeline = [...timeline, type === 'wd' ? `${runs+1}wd` : type === 'nb' ? `${runs+1}nb` : runs.toString()];
    
    let nextBalls = balls;
    let nextBatters = [...currentBatters];

    if (!isExtra) {
      nextBalls++;
      nextBatters = currentBatters.map(b => b.onStrike ? { ...b, runs: b.runs + runs, balls: b.balls + 1 } : b);
      if (runs % 2 !== 0) nextBatters = nextBatters.map(b => ({ ...b, onStrike: !b.onStrike }));
      if ((nextBalls) % 6 === 0) {
        nextBatters = nextBatters.map(b => ({ ...b, onStrike: !b.onStrike }));
        setModal('newBowler');
      }
    }

    setScore(newScore);
    setTimeline(newTimeline);
    setBalls(nextBalls);
    setCurrentBatters(nextBatters);
    if (type === 'nb') setFreeHit(true); else if (!isExtra) setFreeHit(false);

    pushToCloud({ score: newScore, timeline: newTimeline, balls: nextBalls, currentBatters: nextBatters });
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setScore(last.score); setWickets(last.wickets); setBalls(last.balls);
    setTimeline(last.timeline); setFreeHit(last.freeHit);
    setCurrentBatters(last.currentBatters); setCurrentBowler(last.currentBowler);
    setHistory(history.slice(0, -1));
    pushToCloud(last);
  };

  // --- UI COMPONENTS ---
  const LoginScreen = () => (
    <div className="min-h-screen bg-cric-dark flex flex-col items-center justify-center p-6 text-white">
      <Trophy className="w-16 h-16 text-cric-neon mb-4 animate-bounce" />
      <h1 className="text-4xl font-black italic text-cric-neon uppercase tracking-tighter">CricScore Cloud</h1>
      <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mb-8">Professional Scorer Portal</p>
      <button onClick={() => signInWithPopup(auth, provider)} className="flex items-center gap-3 bg-white text-black px-8 py-4 rounded-2xl font-black uppercase text-sm hover:scale-105 transition-all">
        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="" />
        Sign in with Google
      </button>
    </div>
  );

  const SetupScreen = () => (
    <div className="min-h-screen bg-cric-dark p-6 text-white flex flex-col justify-center">
      <div className="bg-cric-slate p-8 rounded-[40px] border border-slate-800 space-y-6">
        <h2 className="text-2xl font-black uppercase italic text-cric-neon">Match Setup</h2>
        <div className="space-y-4">
          <input className="w-full bg-cric-dark p-4 rounded-2xl outline-none border border-slate-800 focus:border-cric-neon" placeholder="Team A Name" onChange={e => setMatchSettings({...matchSettings, teamA: e.target.value})} />
          <input className="w-full bg-cric-dark p-4 rounded-2xl outline-none border border-slate-800 focus:border-cric-neon" placeholder="Team B Name" onChange={e => setMatchSettings({...matchSettings, teamB: e.target.value})} />
          <div className="flex gap-4">
            {[5, 10, 20].map(o => (
              <button key={o} onClick={() => setMatchSettings({...matchSettings, totalOvers: o})} className={`flex-1 py-3 rounded-xl font-black ${matchSettings.totalOvers === o ? 'bg-cric-neon text-cric-dark' : 'bg-cric-dark border border-slate-800'}`}>{o} OV</button>
            ))}
          </div>
        </div>
        <button onClick={() => {
          const id = `match_${Date.now()}`;
          setMatchId(id);
          setIsMatchStarted(true);
          pushToCloud({ ...matchSettings, score: 0, wickets: 0, balls: 0 });
        }} className="w-full h-16 bg-cric-neon text-cric-dark rounded-2xl font-black uppercase mt-4">Start Live Stream</button>
      </div>
    </div>
  );

  if (!user) return <LoginScreen />;
  if (!isMatchStarted) return <SetupScreen />;

  return (
    <div className="min-h-screen bg-cric-dark text-white flex flex-col">
      {/* Header */}
      <div className="p-4 bg-cric-slate/50 border-b border-slate-800 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-[10px] font-black uppercase text-slate-400">Live Sync Active</span>
        </div>
        <button onClick={() => signOut(auth)} className="text-[10px] font-black text-rose-500 uppercase flex items-center gap-1">
          <LogOut size={12}/> Logout
        </button>
      </div>

      {/* Scoreboard Area */}
      <div className="p-6 bg-cric-slate rounded-b-[40px] border-b border-slate-800 shadow-2xl">
        <div className="flex justify-between items-start">
          <div className="space-y-3">
            {currentBatters.map((b, i) => (
              <div key={i} className={`transition-all ${b.onStrike ? 'opacity-100' : 'opacity-40 scale-90 origin-left'}`}>
                <p className="text-[10px] font-black text-slate-500 uppercase">{b.onStrike ? 'Striking' : 'Batting'}</p>
                <p className="text-xl font-black">{b.name} {b.onStrike && '★'}</p>
                <p className="text-2xl font-black text-cric-neon">{b.runs} <span className="text-xs text-slate-500 font-normal">({b.balls})</span></p>
              </div>
            ))}
          </div>
          <div className="text-right">
            <h1 className="text-7xl font-black italic tracking-tighter leading-none">{score}/{wickets}</h1>
            <p className="text-slate-400 font-mono text-sm mt-2 uppercase tracking-widest">{Math.floor(balls/6)}.{balls%6} / {matchSettings.totalOvers} OV</p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="p-6 flex-1 flex flex-col justify-end gap-4">
        <div className="grid grid-cols-4 gap-2">
          {[0, 1, 2, 3].map(r => (
            <button key={r} onClick={() => handleAction(r)} className="h-14 bg-cric-slate border border-slate-800 rounded-xl font-black text-xl">{r}</button>
          ))}
          <button className="h-14 bg-rose-600 rounded-xl font-black text-xs uppercase" onClick={() => setModal('wicket')}>Wicket</button>
          <button onClick={() => handleAction(4)} className="col-span-2 h-20 bg-cric-neon text-cric-dark rounded-[24px] font-black text-4xl italic">4</button>
          <button onClick={() => handleAction(6)} className="col-span-2 h-20 bg-cric-neon text-cric-dark rounded-[24px] font-black text-4xl italic">6</button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => handleAction(0, 'wd')} className="h-12 bg-slate-900 border border-slate-800 rounded-xl text-xs font-black">WIDE (+1)</button>
          <button onClick={() => handleAction(0, 'nb')} className="h-12 bg-slate-900 border border-slate-800 rounded-xl text-xs font-black">NO BALL (+1)</button>
        </div>

        <div className="flex justify-between items-center py-2">
          <button onClick={handleUndo} className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase hover:text-white"><Undo2 size={16}/> Undo</button>
          <div className="text-[10px] font-black uppercase bg-slate-900 px-4 py-2 rounded-xl border border-slate-800">Bowler: <span className="text-cric-neon">{currentBowler.name}</span></div>
        </div>
      </div>
    </div>
  );
};

export default LiveScorer;