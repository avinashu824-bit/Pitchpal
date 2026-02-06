
import React, { useState } from 'react';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && name) {
      const normalizedEmail = email.toLowerCase().trim();
      const lastLogin = new Date().toLocaleString();
      const userData: User = { name, email: normalizedEmail, lastLogin };
      
      const usersData = JSON.parse(localStorage.getItem('pitchpal_registry') || '{}');
      usersData[normalizedEmail] = userData;
      localStorage.setItem('pitchpal_registry', JSON.stringify(usersData));
      
      onLogin(userData);
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center px-4 relative z-10 overflow-hidden">
      
      {/* --- ENHANCED STARTUP INDIA WATERMARK LAYER --- */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none -z-10">
        <div className="flex flex-col items-center justify-center space-y-[-6vw] animate-float-slow opacity-40">
          {/* Outlined "STARTUP" */}
          <h2 className="text-[25vw] font-black leading-none tracking-tighter text-transparent select-none filter drop-shadow-[0_0_20px_rgba(255,255,255,0.1)]" 
              style={{ WebkitTextStroke: '3px rgba(255, 255, 255, 0.4)' }}>
            STARTUP
          </h2>
          
          {/* Gradient Filled & Outlined "INDIA" */}
          <h2 className="text-[32vw] font-black leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-orange-500/80 via-white/60 to-emerald-500/80 filter drop-shadow-[0_0_40px_rgba(255,255,255,0.15)]"
              style={{ WebkitTextStroke: '2px rgba(255, 255, 255, 0.2)' }}>
            INDIA
          </h2>
        </div>
        
        {/* Cinematic Horizontal Light Beam */}
        <div className="absolute top-1/2 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-white/20 to-transparent blur-sm"></div>
      </div>

      <div className="max-w-md w-full animate-in fade-in zoom-in duration-1000 relative">
        {/* Ambient Glow behind the card */}
        <div className="absolute -inset-20 bg-indigo-500/10 blur-[120px] rounded-full opacity-50"></div>
        
        <div className="glass p-10 md:p-14 rounded-[3.5rem] border border-white/10 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.7)] backdrop-blur-[40px] relative overflow-hidden group/card">
          {/* Glowing Tricolor Animated Border */}
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-orange-500 via-white to-emerald-500 opacity-60 animate-liquid-gradient bg-[length:200%_auto]"></div>
          
          <div className="text-center mb-14">
            <div className="relative inline-block mb-10 group">
              <div className="absolute -inset-6 bg-gradient-to-tr from-indigo-500 via-purple-500 to-red-500 rounded-full blur-2xl opacity-30 group-hover:opacity-60 transition duration-1000 group-hover:duration-200 animate-spin-slow"></div>
              <div className="relative w-28 h-28 bg-slate-950/80 rounded-[2.5rem] flex items-center justify-center text-6xl shadow-2xl border border-white/10 transform transition-transform duration-700 group-hover:scale-110 group-hover:rotate-12 backdrop-blur-xl">
                🚀
              </div>
            </div>
            
            <h1 className="text-5xl font-black text-white tracking-tighter mb-4">
              PITCH<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-red-400">PAL</span>
            </h1>
            <div className="flex items-center justify-center gap-3">
              <div className="h-[1px] w-8 bg-gradient-to-r from-transparent to-slate-500"></div>
              <p className="text-slate-400 text-[11px] font-black uppercase tracking-[0.4em] opacity-70">
                Founders' Gate
              </p>
              <div className="h-[1px] w-8 bg-gradient-to-l from-transparent to-slate-500"></div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="space-y-4">
              <label className="block text-[10px] font-black uppercase tracking-[0.5em] text-slate-500 ml-3">
                Founder Identity
              </label>
              <div className="relative group/input">
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter Full Name"
                  className="w-full bg-slate-950/40 border-2 border-white/5 rounded-[1.5rem] px-8 py-6 focus:border-indigo-500/50 focus:ring-8 focus:ring-indigo-500/5 outline-none transition-all text-white font-bold placeholder:text-slate-800 placeholder:font-medium text-xl shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="block text-[10px] font-black uppercase tracking-[0.5em] text-slate-500 ml-3">
                Digital Passport
              </label>
              <div className="relative group/input">
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="visionary@startup.io"
                  className="w-full bg-slate-950/40 border-2 border-white/5 rounded-[1.5rem] px-8 py-6 focus:border-red-500/50 focus:ring-8 focus:ring-red-500/5 outline-none transition-all text-white font-bold placeholder:text-slate-800 placeholder:font-medium text-xl shadow-inner"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full group relative py-7 bg-white rounded-3xl overflow-hidden shadow-[0_25px_50px_-12px_rgba(255,255,255,0.1)] transition-all transform active:scale-[0.97] hover:scale-[1.02]"
            >
              <div className="absolute inset-0 bg-slate-950 group-hover:bg-slate-900 transition-colors"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              
              <span className="relative z-10 font-black text-white text-2xl tracking-[0.05em] flex items-center justify-center gap-4">
                INITIALIZE SESSION 
                <svg className="w-6 h-6 group-hover:translate-x-2 transition-transform duration-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </span>
            </button>
          </form>
          
          <div className="mt-16 pt-10 border-t border-white/5 text-center">
            <div className="flex flex-col items-center gap-4 opacity-40 hover:opacity-100 transition-opacity cursor-default group/footer">
               <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black text-slate-400 tracking-[0.4em] uppercase">Built for</span>
                  <span className="text-[10px] font-black bg-gradient-to-r from-orange-400 via-white to-emerald-400 bg-clip-text text-transparent tracking-[0.4em] uppercase">The Bharat Renaissance</span>
               </div>
            </div>
          </div>
        </div>
        
        <div className="mt-10 flex flex-col items-center gap-2">
          <p className="text-center text-slate-700 text-[9px] font-black uppercase tracking-[0.6em] opacity-50">
            Encrypted Session Protocol V.2.5
          </p>
        </div>
      </div>

      <style>{`
        @keyframes float-slow {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-30px) scale(1.05); }
        }
        .animate-float-slow {
          animation: float-slow 12s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default Login;
