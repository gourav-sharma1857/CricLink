import React, { useState, useEffect } from 'react';
import { Undo2, UserPlus, ShieldAlert, X, Info, UserCheck, Play } from 'lucide-react';

const LiveScorer = () => {
  // --- CORE STATE ---
  const [score, setScore] = useState(0);
  const [wickets, setWickets] = useState(0);
  const [balls, setBalls] = useState(0);
  const [timeline, setTimeline] = useState([]);
  const [freeHit, setFreeHit] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [battingTeam, setBattingTeam] = useState('');
  const [isMatchStarted, setIsMatchStarted] = useState(false);
  const [isMatchOver, setIsMatchOver] = useState(false);
  const [history, setHistory] = useState([]);

  // --- MATCH CONFIG ---
  const [matchSettings, setMatchSettings] = useState({
    teamA: 'Team 1',
    teamB: 'Team 2',
    totalOvers: 5,
    tossWinner: '',
    choice: 'bat',
  });
  const [customOvers, setCustomOvers] = useState('');

  // --- MODALS & PLAYER STATE ---
  const [modal, setModal] = useState(null); // 'wicket', 'newBatter', 'newBowler'
  const [pendingDismissal, setPendingDismissal] = useState(null);
  const [currentBatters, setCurrentBatters] = useState([
    { name: 'Kohli', runs: 0, balls: 0, onStrike: true },
    { name: 'Rohit', runs: 0, balls: 0, onStrike: false },
  ]);
  const [currentBowler, setCurrentBowler] = useState({ name: 'Bumrah', overs: '0.0', runs: 0, wkts: 0 });

  // --- UTILS ---
  const getSR = (runs, balls) => (balls > 0 ? ((runs / balls) * 100).toFixed(1) : "0.0");
  const displayOvers = `${Math.floor(balls / 6)}.${balls % 6}`;

  // --- HISTORY SYSTEM (UNDO) ---
  const saveHistory = () => {
    const snapshot = {
      score, wickets, balls, timeline, freeHit,
      currentBatters: JSON.parse(JSON.stringify(currentBatters)),
      currentBowler: { ...currentBowler }
    };
    setHistory(prev => [...prev, snapshot]);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const lastState = history[history.length - 1];
    setScore(lastState.score);
    setWickets(lastState.wickets);
    setBalls(lastState.balls);
    setTimeline(lastState.timeline);
    setFreeHit(lastState.freeHit);
    setCurrentBatters(lastState.currentBatters);
    setCurrentBowler(lastState.currentBowler);
    setHistory(prev => prev.slice(0, -1));
  };

  // --- OVER TIMELINE LOGIC ---
  const getCurrentOverBalls = () => {
    const currentOver = [];
    let legalBallsCount = 0;
    for (let i = timeline.length - 1; i >= 0; i--) {
      const ball = timeline[i];
      const isExtra = ball.includes('wd') || ball.includes('nb');
      if (!isExtra && legalBallsCount === 6) break;
      currentOver.unshift(ball);
      if (!isExtra) legalBallsCount++;
    }
    return { balls: currentOver, legalCount: legalBallsCount };
  };

  const overData = getCurrentOverBalls();

  // --- ENGINE HANDLERS ---
  const handleAction = (runs, type = 'legal') => {
    saveHistory(); // Snapshot before change
    let totalRuns = runs;
    let isExtra = type !== 'legal';
    let isNoBall = type === 'nb';
    let isWide = type === 'wd';

    setScore(prev => prev + totalRuns + (isExtra ? 1 : 0));
    setTimeline(prev => [...prev, isWide ? `${runs + 1}wd` : isNoBall ? `${runs + 1}nb` : runs.toString()]);

    if (!isExtra) {
      setBalls(prev => {
        const newBalls = prev + 1;
        if (newBalls >= matchSettings.totalOvers * 6) setIsMatchOver(true);
        return newBalls;
      });
      setCurrentBatters(prev => prev.map(b => b.onStrike ? { ...b, runs: b.runs + runs, balls: b.balls + 1 } : b));
      if (runs % 2 !== 0) swapStrike();
      if (freeHit) setFreeHit(false);
      if ((balls + 1) % 6 === 0) {
        swapStrike();
        setModal('newBowler');
      }
    } else {
      if (isNoBall) setFreeHit(true);
      if (runs % 2 !== 0) swapStrike();
    }
  };

  const swapStrike = () => {
    setCurrentBatters(prev => prev.map(b => ({ ...b, onStrike: !b.onStrike })));
  };

  const handleDismissalSelection = (type) => {
    if (freeHit && type !== 'Run Out') return alert("Free Hit! Only Run Out possible.");
    setPendingDismissal(type);
    setModal('newBatter');
  };

  const confirmNewBatter = (name) => {
    saveHistory();
    setWickets(prev => {
      const nextWkts = prev + 1;
      if (nextWkts >= 10) setIsMatchOver(true);
      return nextWkts;
    });
    setTimeline(prev => [...prev, 'W']);
    setBalls(prev => prev + 1);
    setCurrentBatters(prev => prev.map(b => b.onStrike ? { name, runs: 0, balls: 0, onStrike: true } : b));
    setModal(null);
    setPendingDismissal(null);
    if (freeHit) setFreeHit(false);
    if ((balls + 1) % 6 === 0) setModal('newBowler');
  };

  const startMatch = () => {
    const { teamA, teamB, tossWinner, choice } = matchSettings;
    setBattingTeam(choice === 'bat' ? tossWinner : (tossWinner === teamA ? teamB : teamA));
    setIsMatchStarted(true);
  };

  // --- SUB-COMPONENTS ---
  const MatchSetup = () => (
    <div className="min-h-screen bg-cric-dark text-white p-6 flex flex-col justify-center animate-in fade-in duration-500">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-black italic text-cric-neon uppercase">Match Setup</h1>
      </div>

      <div className="space-y-6 bg-cric-slate p-6 rounded-[32px] border border-slate-800">
        <div className="grid grid-cols-2 gap-4">
          <input className="bg-cric-dark border border-slate-800 p-4 rounded-2xl outline-none" placeholder="Team A" value={matchSettings.teamA} onChange={(e) => setMatchSettings({...matchSettings, teamA: e.target.value})} />
          <input className="bg-cric-dark border border-slate-800 p-4 rounded-2xl outline-none" placeholder="Team B" value={matchSettings.teamB} onChange={(e) => setMatchSettings({...matchSettings, teamB: e.target.value})} />
        </div>

        <div>
          <label className="text-[10px] font-black uppercase text-slate-500 block mb-2">Total Overs</label>
          <div className="grid grid-cols-5 gap-2">
            {[2, 5, 10, 20].map(ov => (
              <button key={ov} onClick={() => {setMatchSettings({...matchSettings, totalOvers: ov}); setCustomOvers('')}} className={`py-3 rounded-xl font-bold ${matchSettings.totalOvers === ov && !customOvers ? 'bg-cric-neon text-cric-dark' : 'bg-cric-dark'}`}>{ov}</button>
            ))}
            <input type="number" placeholder="Custom" className="bg-cric-dark border border-slate-800 rounded-xl text-center text-xs outline-none focus:border-cric-neon" value={customOvers} onChange={(e) => {setCustomOvers(e.target.value); setMatchSettings({...matchSettings, totalOvers: parseInt(e.target.value) || 0})}} />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800">
          <p className="text-[10px] font-black uppercase text-slate-500 text-center mb-4">Toss Winner</p>
          <div className="flex gap-4">
            {[matchSettings.teamA, matchSettings.teamB].map(t => (
              <button key={t} onClick={() => setMatchSettings({...matchSettings, tossWinner: t})} className={`flex-1 p-4 rounded-2xl text-xs font-black border ${matchSettings.tossWinner === t ? 'border-cric-neon text-cric-neon' : 'border-slate-800'}`}>{t}</button>
            ))}
          </div>
        </div>
      </div>

      <button onClick={startMatch} disabled={!matchSettings.tossWinner} className={`mt-10 h-20 rounded-[28px] font-black text-2xl uppercase ${matchSettings.tossWinner ? 'bg-cric-neon text-cric-dark' : 'bg-slate-800 opacity-50'}`}>Start Game</button>
    </div>
  );

  const ManualScorer = () => (
    <div className="fixed inset-0 z-[300] bg-cric-dark flex flex-col p-6 overflow-y-auto">
      <h2 className="text-4xl font-black italic text-cric-neon uppercase mb-6">Match Review</h2>
      <div className="space-y-4">
        <div className="bg-cric-slate p-6 rounded-[32px] border border-slate-800">
          <label className="text-[10px] font-black text-slate-500 uppercase block mb-2">Adjust Final Score</label>
          <div className="flex items-center gap-4">
            <input type="number" className="bg-transparent text-5xl font-black w-24 outline-none" value={score} onChange={(e) => setScore(parseInt(e.target.value) || 0)} />
            <span className="text-4xl text-slate-700">/</span>
            <input type="number" className="bg-transparent text-5xl font-black w-20 outline-none" value={wickets} onChange={(e) => setWickets(parseInt(e.target.value) || 0)} />
          </div>
        </div>
        {currentBatters.map((b, i) => (
          <div key={i} className="bg-cric-slate p-4 rounded-2xl border border-slate-800 flex items-center gap-4">
            <input className="flex-1 bg-cric-dark p-2 rounded-lg font-bold" value={b.name} onChange={(e) => {const u = [...currentBatters]; u[i].name = e.target.value; setCurrentBatters(u)}} />
            <input type="number" className="w-16 bg-cric-dark p-2 rounded-lg text-center text-cric-neon font-black" value={b.runs} onChange={(e) => {const u = [...currentBatters]; u[i].runs = parseInt(e.target.value) || 0; setCurrentBatters(u)}} />
          </div>
        ))}
      </div>
      <button onClick={() => window.location.reload()} className="mt-auto h-20 bg-cric-neon text-cric-dark rounded-[28px] font-black uppercase text-xl">Close & Save</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-cric-dark text-white font-sans relative">
      {!isMatchStarted ? <MatchSetup /> : (
        <>
          {isMatchOver && <ManualScorer />}
          {modal && (
            <div className="absolute inset-0 z-[100] bg-cric-dark/95 backdrop-blur-md flex items-end">
              <div className="w-full bg-cric-slate rounded-t-[40px] p-8 animate-in slide-in-from-bottom">
                {modal === 'wicket' && (
                  <div className="grid grid-cols-2 gap-3">
                    {['Bowled', 'Caught', 'LBW', 'Run Out', 'Stumped'].map(t => (
                      <button key={t} onClick={() => handleDismissalSelection(t)} className="py-4 bg-cric-dark rounded-2xl font-bold border border-slate-800 hover:border-rose-500">{t}</button>
                    ))}
                  </div>
                )}
                {modal === 'newBatter' && (
                  <div className="grid grid-cols-2 gap-3">
                    {['Virat', 'Rahul', 'Hardik', 'Pant'].map(n => (
                      <button key={n} onClick={() => confirmNewBatter(n)} className="py-4 bg-cric-dark rounded-2xl font-bold border border-slate-800 text-cric-neon"><UserPlus className="inline w-4 mr-2"/>{n}</button>
                    ))}
                  </div>
                )}
                {modal === 'newBowler' && (
                  <div className="grid grid-cols-2 gap-3">
                    {['Bumrah', 'Shami', 'Siraj', 'Ashwin'].map(n => (
                      <button key={n} onClick={() => {setCurrentBowler({...currentBowler, name: n}); setModal(null)}} className="py-4 bg-cric-dark rounded-2xl font-bold border border-slate-800 text-cric-neon"><UserCheck className="inline w-4 mr-2"/>{n}</button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="bg-cric-slate p-6 rounded-b-[40px] border-b border-slate-800">
            <div className="flex justify-between items-start mb-6">
              <div className="flex gap-2">
                {currentBatters.map((b, i) => (
                  <div key={i} className={`p-3 rounded-2xl border transition-all ${b.onStrike ? 'bg-cric-dark border-cric-neon/50' : 'opacity-40 border-transparent'}`}>
                    <p className="text-[10px] font-black uppercase text-slate-500">{b.onStrike ? 'Striking' : 'Batting'}</p>
                    <p className="font-black">{b.name}</p>
                    <p className="text-xl font-black text-cric-neon">{b.runs}<span className="text-xs text-slate-500 ml-1">({b.balls})</span></p>
                  </div>
                ))}
              </div>
              <div className="text-right">
                <p className="text-5xl font-black italic">{score}/{wickets}</p>
                <p className="text-slate-400 font-mono text-sm uppercase">{displayOvers} / {matchSettings.totalOvers}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-cric-dark/50 p-3 rounded-2xl border border-slate-800">
              <span className="text-[8px] font-black text-slate-500 uppercase">This Over</span>
              <div className="flex gap-2 flex-wrap">
                {overData.balls.map((ball, i) => (
                  <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black border ${ball === 'W' ? 'bg-rose-500 border-rose-400' : ball.includes('nb') || ball.includes('wd') ? 'border-amber-500 text-amber-500' : 'border-slate-700 text-slate-400'}`}>{ball}</div>
                ))}
                {Array.from({ length: Math.max(0, 6 - overData.legalCount) }).map((_, i) => (
                  <div key={i} className="w-8 h-8 rounded-full border border-dashed border-slate-800 flex items-center justify-center text-slate-800">•</div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div className="grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map(r => <button key={r} onClick={() => handleAction(r)} className="h-14 bg-cric-slate rounded-xl font-black text-xl border border-slate-800">{r}</button>)}
              <button onClick={() => setModal('wicket')} className="h-14 bg-rose-600 rounded-xl font-black text-xs uppercase">Wicket</button>
              <button onClick={() => handleAction(4)} className="col-span-2 h-14 bg-cric-neon text-cric-dark rounded-xl font-black text-2xl">4</button>
              <button onClick={() => handleAction(6)} className="col-span-2 h-14 bg-cric-neon text-cric-dark rounded-xl font-black text-2xl">6</button>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-cric-slate/30 p-4 rounded-3xl border border-slate-800">
               <div className="flex gap-2"><button onClick={() => handleAction(0, 'wd')} className="flex-1 h-12 bg-slate-900 rounded-xl text-xs font-bold border border-slate-800">WD</button><button onClick={() => handleAction(4, 'wd')} className="flex-1 h-12 bg-slate-900 rounded-xl text-xs font-bold border border-slate-800">+4</button></div>
               <div className="flex gap-2"><button onClick={() => handleAction(0, 'nb')} className="flex-1 h-12 bg-slate-900 rounded-xl text-xs font-bold border border-slate-800">NB</button><button onClick={() => handleAction(4, 'nb')} className="flex-1 h-12 bg-slate-900 rounded-xl text-xs font-bold border border-slate-800">+4</button></div>
            </div>

            <div className="flex justify-between items-center mt-auto">
              <button onClick={handleUndo} className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase"><Undo2 size={16}/> Undo</button>
              <div className="text-[10px] font-black uppercase bg-slate-900 px-4 py-2 rounded-xl border border-slate-800">Bowler: <span className="text-cric-neon">{currentBowler.name}</span></div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default LiveScorer;