import React, { useState, useEffect } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import Auth from './components/Auth';
import LiveScorer from './features/LiveScorer';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-[#34d399] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-[#34d399] font-black uppercase tracking-widest text-xs">CricLink Loading...</p>
      </div>
    </div>
  );

  // If user exists, we "link" them to the scorer. Otherwise, show Auth.
  return (
    <div className="App">
      {user ? <LiveScorer user={user} /> : <Auth />}
    </div>
  );
}

export default App;