import React, { useState } from 'react';
import { Undo2, UserPlus, ShieldAlert, ChevronDown, UserCheck, X, Info } from 'lucide-react';
const LiveScorer = () => {
  // --- CORE STATE ---
  const [score, setScore] = useState(0);
  const [wickets, setWickets] = useState(0);
  const [balls, setBalls] = useState(0);
  const [timeline, setTimeline] = useState([]);
  const [freeHit, setFreeHit] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  // --- MODAL & FLOW STATES ---
  const [modal, setModal] = useState(null); // 'wicket', 'newBatter', 'newBowler'
  const [pendingDismissal, setPendingDismissal] = useState(null);

  // --- PLAYER STATE ---
  const [currentBatters, setCurrentBatters] = useState([
    { name: 'Kohli', runs: 0, balls: 0, onStrike: true },
    { name: 'Rohit', runs: 0, balls: 0, onStrike: false },
  ]);
  const [currentBowler, setCurrentBowler] = useState({ name: 'Bumrah', overs: '0.0', runs: 0, wkts: 0 });

  const getSR = (runs, balls) => (balls > 0 ? ((runs / balls) * 100).toFixed(1) : "0.0");
  const overs = `${Math.floor(balls / 6)}.${balls % 6}`;
  
  // Logic to show only the current over in the timeline
  const displayBalls = balls % 6 === 0 && balls !== 0 && timeline.length > 0 && timeline[timeline.length-1] !== 'W'
    ? timeline.slice(-6) 
    : timeline.slice(-(balls % 6));

  // --- ENGINE HANDLERS ---
  const handleAction = (runs, type = 'legal') => {
    let totalRuns = runs;
    let isExtra = type !== 'legal';
    let isNoBall = type === 'nb';
    let isWide = type === 'wd';

    setScore(prev => prev + totalRuns + (isExtra ? 1 : 0));
    setTimeline(prev => [...prev, isWide ? `${runs + 1}wd` : isNoBall ? `${runs + 1}nb` : runs.toString()]);

    if (!isExtra) {
      setBalls(prev => prev + 1);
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

  // Step 1: Handle the type of out selected
  const handleDismissalSelection = (type) => {
    if (freeHit && type !== 'Run Out') {
      alert("Free Hit! Only Run Out is allowed.");
      return;
    }
    setPendingDismissal(type);
    setModal('newBatter'); // Automatically move to Step 2
  };

  // Step 2: Confirm the new player and update the score
  const confirmNewBatter = (name) => {
    setWickets(prev => prev + 1);
    setTimeline(prev => [...prev, 'W']);
    setBalls(prev => prev + 1);
    
    // Replace the striker who got out
    setCurrentBatters(prev => prev.map(b => 
      b.onStrike ? { name: name, runs: 0, balls: 0, onStrike: true } : b
    ));

    setModal(null);
    setPendingDismissal(null);
    if (freeHit) setFreeHit(false);

    // Over end check after a wicket
    if ((balls + 1) % 6 === 0) {
      setModal('newBowler');
    }
  };

  return (
    <div className="min-h-screen bg-cric-dark text-white flex flex-col relative font-sans">
      
      {/* --- DYNAMIC MODALS --- */}
      {modal && (
        <div className="absolute inset-0 z-[100] bg-cric-dark/95 backdrop-blur-md flex items-end">
          <div className="w-full bg-cric-slate rounded-t-[40px] p-8 border-t border-cric-neon/20 animate-in slide-in-from-bottom duration-300">
            
            {/* WICKET TYPE SELECTION */}
            {modal === 'wicket' && (
              <>
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-rose-500 font-black italic text-2xl uppercase tracking-tighter">How Out?</h3>
                    <X onClick={() => setModal(null)} className="text-slate-500" />
                </div>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {['Bowled', 'Caught', 'LBW', 'Run Out', 'Stumped'].map(type => (
                    <button key={type} onClick={() => handleDismissalSelection(type)} className="py-4 bg-cric-dark border border-slate-800 rounded-2xl font-bold hover:border-rose-500">
                      {type}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* NEW BATTER SELECTION */}
            {modal === 'newBatter' && (
              <>
                <h3 className="text-cric-neon font-black italic text-2xl mb-2 uppercase tracking-tighter">Next Batter</h3>
                <p className="text-slate-500 text-[10px] uppercase mb-6">Replacing {currentBatters.find(b => b.onStrike)?.name} ({pendingDismissal})</p>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {['Virat', 'Rohit', 'Hardik', 'Pant'].map(name => (
                    <button key={name} onClick={() => confirmNewBatter(name)} className="py-4 bg-cric-dark border border-slate-800 rounded-2xl flex items-center justify-center gap-2 font-bold">
                      <UserPlus className="w-4 h-4 text-cric-neon" /> {name}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* NEW BOWLER SELECTION */}
            {modal === 'newBowler' && (
              <>
                <h3 className="text-cric-neon font-black italic text-2xl mb-6 uppercase tracking-tighter">Next Bowler</h3>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {['Bumrah', 'Shami', 'Siraj', 'Ashwin'].map(name => (
                    <button key={name} onClick={() => { setCurrentBowler({ ...currentBowler, name }); setModal(null); }} className="py-4 bg-cric-dark border border-slate-800 rounded-2xl font-bold text-cric-neon">
                      <UserCheck className="w-4 h-4" /> {name}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* --- SCOREBOARD --- */}
      <div className="bg-cric-slate p-6 rounded-b-[40px] border-b border-slate-800 shadow-2xl">
        <div className="flex justify-between items-start mb-6">
          <div className="flex-1">
            <div className="flex gap-4">
              {currentBatters.map((b, i) => (
                <div key={i} className={`p-3 rounded-2xl transition-all ${b.onStrike ? 'bg-cric-dark border border-slate-800 ring-1 ring-cric-neon/30' : 'opacity-40'}`}>
                  <p className="text-[10px] font-bold uppercase text-slate-500 mb-1">{b.onStrike ? 'Striker' : 'Non-Striker'}</p>
                  <p className="text-sm font-black">{b.name} {b.onStrike && '★'}</p>
                  <p className="text-xl font-black text-cric-neon">{b.runs}<span className="text-xs text-slate-500 font-normal ml-1">({b.balls})</span></p>
                </div>
              ))}
            </div>
            {freeHit && (
              <div className="mt-3 flex items-center gap-2 text-rose-500 animate-pulse bg-rose-500/10 w-fit px-3 py-1 rounded-full border border-rose-500/20">
                <ShieldAlert className="w-3 h-3" /> <span className="text-[10px] font-black uppercase tracking-widest">Free Hit</span>
              </div>
            )}
          </div>
          <div className="text-right">
            <span className="text-6xl font-black italic tracking-tighter leading-none">{score}/{wickets}</span>
            <p className="text-slate-400 font-mono text-sm mt-2 uppercase tracking-widest">{overs} Overs</p>
          </div>
        </div>

        {/* OVER TIMELINE */}
        <div className="flex items-center gap-3 bg-cric-dark/50 p-2 rounded-2xl border border-slate-800">
          <span className="text-[8px] font-black text-slate-500 uppercase vertical-text">This Over</span>
          <div className="flex gap-2">
            {displayBalls.map((ball, i) => (
              <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black border ${
                ball === 'W' ? 'bg-rose-500 border-rose-400 shadow-lg shadow-rose-900/40' : ball.includes('nb') || ball.includes('wd') ? 'border-amber-500 text-amber-500' : 'border-slate-700 text-slate-400'
              }`}>
                {ball}
              </div>
            ))}
            {Array.from({ length: 6 - displayBalls.length }).map((_, i) => (
              <div key={i} className="w-8 h-8 rounded-full border border-dashed border-slate-800 flex items-center justify-center text-slate-800 text-[10px]">•</div>
            ))}
          </div>
        </div>
      </div>

      {/* --- MATCH SUMMARY OVERLAY --- */}
{showSummary && (
  <div className="absolute inset-0 z-[200] bg-cric-dark flex flex-col animate-in fade-in duration-300">
    <header className="p-6 border-b border-slate-800 flex justify-between items-center bg-cric-slate">
      <div>
        <h2 className="text-cric-neon font-black italic text-2xl uppercase tracking-tighter">Scorecard</h2>
        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Innings 1 • Team Alpha</p>
      </div>
      <button 
        onClick={() => setShowSummary(false)}
        className="bg-slate-800 p-3 rounded-full text-white hover:bg-slate-700"
      >
        <X className="w-6 h-6" />
      </button>
    </header>

    <div className="flex-1 overflow-y-auto p-6">
      {/* Batting Table */}
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="text-[10px] text-slate-500 uppercase tracking-widest border-b border-slate-800">
            <th className="pb-4 font-black">Batter</th>
            <th className="pb-4 font-black text-right">R</th>
            <th className="pb-4 font-black text-right">B</th>
            <th className="pb-4 font-black text-right text-cric-neon">SR</th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {/* We'll map through your players here. For now, showing current batters */}
          {currentBatters.map((b, i) => (
            <tr key={i} className="border-b border-slate-900/50">
              <td className="py-4 font-bold flex items-center gap-2">
                {b.name} {b.onStrike && <span className="w-1.5 h-1.5 bg-cric-neon rounded-full"></span>}
              </td>
              <td className="py-4 text-right font-black">{b.runs}</td>
              <td className="py-4 text-right text-slate-400">{b.balls}</td>
              <td className="py-4 text-right font-mono text-xs text-cric-neon">{getSR(b.runs, b.balls)}</td>
            </tr>
          ))}
          {/* Empty rows for other batters */}
          {['Virat', 'Rohit'].map((name, i) => (
            <tr key={i} className="border-b border-slate-900/50 opacity-40">
              <td className="py-4 font-medium text-slate-500">{name}</td>
              <td className="py-4 text-right">0</td>
              <td className="py-4 text-right">0</td>
              <td className="py-4 text-right">0.0</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Extras Summary */}
      <div className="mt-8 p-4 bg-cric-slate/50 rounded-2xl border border-slate-800 flex justify-between items-center">
        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Extras</span>
        <div className="flex gap-4 font-bold text-sm">
          <span>{timeline.filter(b => b.includes('wd')).length} WD</span>
          <span>{timeline.filter(b => b.includes('nb')).length} NB</span>
        </div>
      </div>
    </div>

    {/* Big Total Footer */}
    <footer className="p-8 bg-cric-slate border-t border-slate-800 text-center">
      <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Total Score</p>
      <h3 className="text-6xl font-black italic tracking-tighter">
        {score}<span className="text-cric-neon">/</span>{wickets}
      </h3>
      <p className="text-slate-400 font-mono mt-2 uppercase text-xs">Overs {overs}</p>
    </footer>
  </div>
)}

      {/* --- BUTTON GRID --- */}
      <div className="p-6 flex flex-col gap-4">
        <div className="grid grid-cols-4 gap-2">
          {[0, 1, 2, 3, 5].map(run => (
            <button key={run} onClick={() => handleAction(run)} className="h-12 bg-cric-slate border border-slate-800 rounded-xl font-black text-lg active:scale-90 transition-all">{run}</button>
          ))}
          <button onClick={() => setModal('wicket')} className="h-12 bg-rose-600 rounded-xl font-black text-xs uppercase tracking-tighter shadow-lg shadow-rose-900/20">Wicket</button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button onClick={() => handleAction(4)} className="h-20 bg-cric-neon text-cric-dark rounded-[24px] flex flex-col items-center justify-center shadow-lg active:scale-95 transition-all">
            <span className="text-4xl font-black italic leading-none">4</span>
            <span className="text-[8px] font-black uppercase">Boundary</span>
          </button>
          <button onClick={() => handleAction(6)} className="h-20 bg-cric-neon text-cric-dark rounded-[24px] flex flex-col items-center justify-center shadow-lg active:scale-95 transition-all">
            <span className="text-4xl font-black italic leading-none">6</span>
            <span className="text-[8px] font-black uppercase">Maximum</span>
          </button>
        </div>

        <div className="bg-cric-slate/30 border border-slate-800 p-3 rounded-3xl grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
             <p className="text-[8px] font-black text-slate-600 uppercase ml-1">Wides (WD)</p>
             <div className="flex gap-2">
               <button onClick={() => handleAction(0, 'wd')} className="flex-1 h-10 bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold">WD</button>
               <button onClick={() => handleAction(4, 'wd')} className="flex-1 h-10 bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold">+4</button>
             </div>
          </div>
          <div className="flex flex-col gap-2">
             <p className="text-[8px] font-black text-slate-600 uppercase ml-1">No Balls (NB)</p>
             <div className="flex gap-2">
               <button onClick={() => handleAction(0, 'nb')} className="flex-1 h-10 bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold">NB</button>
               <button onClick={() => handleAction(4, 'nb')} className="flex-1 h-10 bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold">+4</button>
             </div>
          </div>
        </div>

        <div className="flex justify-between items-center text-slate-500">
  <button className="flex items-center gap-2 text-[10px] font-black hover:text-white uppercase">
    <Undo2 className="w-4 h-4" /> Undo
  </button>
  
  {/* NEW SUMMARY BUTTON */}
  <button 
    onClick={() => setShowSummary(true)}
    className="flex items-center gap-2 text-[10px] font-black bg-cric-neon/10 text-cric-neon px-4 py-2 rounded-full border border-cric-neon/20 hover:bg-cric-neon hover:text-cric-dark transition-all uppercase"
  >
    <Info className="w-4 h-4" /> Full Scorecard
  </button>

  <div className="text-[10px] font-black uppercase bg-slate-900 px-3 py-1 rounded-lg border border-slate-800">
    Bowler: <span className="text-cric-neon">{currentBowler.name}</span>
  </div>
</div>
      </div>
    </div>
  );
};

export default LiveScorer;