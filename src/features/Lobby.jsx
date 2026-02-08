import React from 'react';
import { UserCheck, Share2, Shield, ArrowLeftRight } from 'lucide-react';

const Lobby = ({ matchCode, players, isHost }) => {
  return (
    <div className="min-h-screen bg-cric-dark text-slate-100 p-6">
      
      {/* Lobby Header */}
      <div className="flex flex-col items-center mb-10 mt-4">
        <div className="bg-cric-slate border border-slate-800 px-6 py-2 rounded-full mb-4">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Match Code</span>
          <h2 className="text-2xl font-mono text-cric-neon font-bold ml-2 inline-block tracking-widest">
            {matchCode}
          </h2>
        </div>
        <p className="text-slate-400 text-sm">Waiting for players to link up...</p>
      </div>

      {/* Team Assignment Area */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        
        {/* Team A */}
        <div className="bg-cric-slate/50 border border-slate-800 rounded-3xl p-5 min-h-[200px]">
          <h3 className="text-cric-neon font-black italic mb-4 flex items-center gap-2 uppercase tracking-tighter">
            <Shield className="w-4 h-4" /> Team Alpha
          </h3>
          <div className="space-y-3">
            {players.filter(p => p.team === 'A').map(player => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </div>
        </div>

        {/* Team B */}
        <div className="bg-cric-slate/50 border border-slate-800 rounded-3xl p-5 min-h-[200px]">
          <h3 className="text-white font-black italic mb-4 flex items-center gap-2 uppercase tracking-tighter">
            <Shield className="w-4 h-4 text-slate-500" /> Team Beta
          </h3>
          <div className="space-y-3">
            {players.filter(p => p.team === 'B').map(player => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </div>
        </div>
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-8 left-6 right-6 flex flex-col gap-3">
        <button className="w-full bg-slate-800 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 border border-slate-700">
          <Share2 className="w-5 h-5" /> Invite Friends
        </button>
        
        {isHost && (
          <button className="w-full bg-cric-neon text-cric-dark font-black py-4 rounded-2xl shadow-[0_0_30px_rgba(163,230,53,0.2)] animate-pulse">
            START MATCH
          </button>
        )}
      </div>
    </div>
  );
};

const PlayerCard = ({ player }) => (
  <div className="flex items-center justify-between bg-cric-dark border border-slate-800 p-3 rounded-2xl group hover:border-cric-neon transition-colors">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-cric-neon">
        {player.name[0]}
      </div>
      <div>
        <p className="font-bold text-sm">{player.name}</p>
        <p className="text-[10px] text-slate-500 font-mono tracking-tighter">{player.id}</p>
      </div>
    </div>
    <UserCheck className="w-4 h-4 text-cric-neon opacity-50" />
  </div>
);

export default Lobby;