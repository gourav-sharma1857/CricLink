import React, { useState } from 'react';
import { Trophy, Users, PlusCircle, ArrowRight, ArrowLeft, Play } from 'lucide-react';
import Lobby from './features/Lobby';
import LiveScorer from './features/LiveScorer';

const App = () => {
  const [view, setView] = useState('home'); // 'home', 'lobby', or 'scorer'
  const [joinCode, setJoinCode] = useState('');

  const [players] = useState([
    { id: 'RAH-4021', name: 'Rahul', team: 'A' },
    { id: 'SAM-8892', name: 'Sam', team: 'A' },
    { id: 'ARV-1102', name: 'Arjun', team: 'B' },
    { id: 'KRI-5543', name: 'Krish', team: 'B' },
  ]);

  const handleJoin = () => {
    if (joinCode.length > 3) {
      setView('lobby');
    } else {
      alert("Please enter a valid Match Code (e.g., CL-1234)");
    }
  };

  // --- VIEW: SCORER PAGE ---
  if (view === 'scorer') {
    return (
      <div className="relative">
        <button 
          onClick={() => setView('lobby')}
          className="absolute top-6 left-6 z-50 bg-cric-slate/50 p-2 rounded-full border border-slate-700 text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <LiveScorer />
      </div>
    );
  }

  // --- VIEW: LOBBY PAGE ---
  if (view === 'lobby') {
    return (
      <div className="relative">
        <button 
          onClick={() => setView('home')}
          className="absolute top-6 left-6 z-50 bg-cric-slate p-2 rounded-full border border-slate-700 text-cric-neon"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        {/* Pass a function to Lobby to start the match */}
        <Lobby 
          matchCode={joinCode || "CL-TEMP"} 
          players={players} 
          isHost={true} 
          onStartMatch={() => setView('scorer')} 
        />
      </div>
    );
  }

  // --- VIEW: HOME PAGE ---
  return (
    <div className="min-h-screen bg-cric-dark text-slate-100 font-sans">
      <nav className="p-6 flex justify-between items-center border-b border-slate-800">
        <h1 className="text-2xl font-black italic tracking-tighter text-cric-neon">
          CRIC<span className="text-white">LINK</span>
        </h1>
        <button className="bg-cric-slate p-2 rounded-full border border-slate-700">
          <Users className="w-5 h-5 text-slate-400" />
        </button>
      </nav>

      <main className="max-w-md mx-auto px-6 py-12 flex flex-col gap-8">
        <section className="text-center">
          <h2 className="text-4xl font-extrabold mb-3 text-white">Your Match, <br/>Linked.</h2>
          <p className="text-slate-400 text-sm">Join a lobby or host a tournament in seconds.</p>
        </section>

        <div className="bg-cric-slate border border-slate-800 rounded-3xl p-6 shadow-2xl">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
            Have a Match Code?
          </label>
          <div className="relative">
            <input 
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="CL-XXXX"
              className="w-full bg-cric-dark border-2 border-slate-800 rounded-2xl py-4 px-6 text-2xl font-mono text-cric-neon outline-none focus:border-cric-neon transition-all uppercase"
            />
            <button 
              onClick={handleJoin}
              className="absolute right-2 top-2 bottom-2 bg-cric-neon text-cric-dark px-4 rounded-xl font-bold flex items-center gap-2 hover:bg-white transition-colors"
            >
              JOIN <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button onClick={() => setView('lobby')} className="flex flex-col items-center justify-center gap-3 bg-cric-slate border border-slate-800 p-6 rounded-3xl hover:border-cric-neon transition-colors group">
            <PlusCircle className="w-6 h-6 text-cric-neon" />
            <span className="font-bold text-sm">Host Match</span>
          </button>
          
          {/* New Scorer Debug Button */}
          <button onClick={() => setView('scorer')} className="flex flex-col items-center justify-center gap-3 bg-cric-slate border border-slate-800 p-6 rounded-3xl hover:border-cric-neon transition-colors group">
            <Play className="w-6 h-6 text-cric-neon" />
            <span className="font-bold text-sm">Open Scorer</span>
          </button>
        </div>
      </main>
    </div>
  );
};

export default App;