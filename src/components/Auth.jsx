import React from 'react';
import { auth, provider, db } from '../firebase'; // Adjust path if needed
import { signInWithPopup } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Trophy, LogIn } from 'lucide-react';

const Auth = () => {
  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Sync user profile to Firestore
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        lastLogin: serverTimestamp(),
      }, { merge: true });

    } catch (error) {
      console.error("Auth Error:", error.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col items-center justify-center p-6 text-white">
      {/* Visual Hexagon Background Pattern or Icon */}
      <div className="relative mb-10">
        <div className="absolute inset-0 bg-emerald-500 blur-3xl opacity-20 animate-pulse"></div>
        <Trophy className="w-20 h-20 text-[#34d399] relative z-10" />
      </div>

      <div className="text-center mb-10">
        <h1 className="text-5xl font-black italic text-[#34d399] uppercase tracking-tighter">
          CricScore<span className="text-white">PRO</span>
        </h1>
        <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.3em] mt-2">
          Precision Cloud Scoring
        </p>
      </div>

      <div className="bg-[#1e293b] p-8 rounded-[32px] border border-slate-800 shadow-2xl w-full max-w-md text-center">
        <h2 className="text-xl font-bold mb-2">Welcome Back</h2>
        <p className="text-slate-400 text-sm mb-8">Sign in to manage your matches and sync live scores to the cloud.</p>
        
        <button 
          onClick={handleGoogleSignIn}
          className="w-full flex items-center justify-center gap-4 bg-white text-black py-4 px-6 rounded-2xl font-black uppercase text-sm hover:bg-[#34d399] transition-all active:scale-95 shadow-lg"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="G" />
          Continue with Google
        </button>

        <p className="mt-8 text-[10px] text-slate-500 uppercase font-bold tracking-widest">
          No separate signup needed
        </p>
      </div>
    </div>
  );
};

export default Auth;