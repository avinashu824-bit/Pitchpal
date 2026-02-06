
import React, { useState, useEffect } from 'react';
import { PersonaType, BudgetLevel, AppState, User, TargetRegion, FeedbackResponse } from './types';
import Header from './components/Header';
import PersonaToggle from './components/PersonaToggle';
import FeedbackDisplay from './components/FeedbackDisplay';
import Login from './components/Login';
import { generateFeedback, refineIdea, generateGlobalFeedback, generateVisionBoard } from './services/geminiService';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const savedUserJson = localStorage.getItem('pitchpal_current_session_user');
    const user = savedUserJson ? JSON.parse(savedUserJson) as User : null;
    
    let pitch = '';
    let persona = PersonaType.HYPE_MAN;
    let budgetLevel = BudgetLevel.LEAN;
    let feedback: FeedbackResponse | null = null;

    if (user && user.email) {
      pitch = localStorage.getItem(`pitchpal_pitch_${user.email}`) || '';
      const savedPersona = localStorage.getItem(`pitchpal_persona_${user.email}`);
      if (savedPersona) persona = savedPersona as PersonaType;
      const savedBudget = localStorage.getItem(`pitchpal_budget_${user.email}`);
      if (savedBudget) budgetLevel = savedBudget as BudgetLevel;
      const savedFeedback = localStorage.getItem(`pitchpal_feedback_${user.email}`);
      if (savedFeedback) feedback = JSON.parse(savedFeedback);
    }

    return {
      user,
      persona,
      budgetLevel,
      pitch,
      isLoading: false,
      isImproving: false,
      isGoingGlobal: false,
      isVisualizing: false,
      feedback,
      error: null,
    };
  });

  const [location, setLocation] = useState<{ lat: number; lng: number } | undefined>();

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => console.log("Location access denied")
      );
    }
  }, []);

  // Persistence side-effects
  useEffect(() => {
    if (state.user && state.user.email) {
      localStorage.setItem(`pitchpal_pitch_${state.user.email}`, state.pitch);
    }
  }, [state.pitch, state.user]);

  useEffect(() => {
    if (state.user && state.user.email) {
      localStorage.setItem(`pitchpal_persona_${state.user.email}`, state.persona);
    }
  }, [state.persona, state.user]);

  useEffect(() => {
    if (state.user && state.user.email) {
      localStorage.setItem(`pitchpal_budget_${state.user.email}`, state.budgetLevel);
    }
  }, [state.budgetLevel, state.user]);

  useEffect(() => {
    if (state.user && state.user.email && state.feedback) {
      localStorage.setItem(`pitchpal_feedback_${state.user.email}`, JSON.stringify(state.feedback));
    } else if (state.user && state.user.email && !state.feedback) {
       localStorage.removeItem(`pitchpal_feedback_${state.user.email}`);
    }
  }, [state.feedback, state.user]);

  const handleLogin = (user: User) => {
    localStorage.setItem('pitchpal_current_session_user', JSON.stringify(user));
    
    const savedPitch = localStorage.getItem(`pitchpal_pitch_${user.email}`) || '';
    const savedPersona = (localStorage.getItem(`pitchpal_persona_${user.email}`) as PersonaType) || PersonaType.HYPE_MAN;
    const savedBudget = (localStorage.getItem(`pitchpal_budget_${user.email}`) as BudgetLevel) || BudgetLevel.LEAN;
    const savedFeedbackJson = localStorage.getItem(`pitchpal_feedback_${user.email}`);
    const savedFeedback = savedFeedbackJson ? JSON.parse(savedFeedbackJson) : null;

    setState(prev => ({ 
      ...prev, 
      user, 
      pitch: savedPitch, 
      persona: savedPersona,
      budgetLevel: savedBudget,
      feedback: savedFeedback,
      error: null 
    }));
  };

  const handleLogout = () => {
    localStorage.removeItem('pitchpal_current_session_user');
    setState(prev => ({ ...prev, user: null, feedback: null, pitch: '', persona: PersonaType.HYPE_MAN, budgetLevel: BudgetLevel.LEAN }));
  };

  const handlePitchChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setState(prev => ({ ...prev, pitch: e.target.value }));
  };

  const handleTogglePersona = (persona: PersonaType) => {
    setState(prev => ({ ...prev, persona }));
  };

  const handleToggleBudget = (budgetLevel: BudgetLevel) => {
    setState(prev => ({ ...prev, budgetLevel }));
  };

  const handleAnalyze = async () => {
    if (!state.pitch.trim()) {
      setState(prev => ({ ...prev, error: "Pitch something first, genius!" }));
      return;
    }
    setState(prev => ({ ...prev, isLoading: true, error: null, feedback: null }));
    try {
      const feedback = await generateFeedback(state.pitch, state.persona, state.budgetLevel, location);
      setState(prev => ({ ...prev, feedback, isLoading: false }));
    } catch (err: any) {
      setState(prev => ({ ...prev, error: err.message, isLoading: false }));
    }
  };

  const handleRefineIdea = async () => {
    if (!state.feedback) return;
    setState(prev => ({ ...prev, isImproving: true, error: null }));
    try {
      const refined = await refineIdea(state.pitch);
      setState(prev => ({
        ...prev,
        isImproving: false,
        feedback: prev.feedback ? { ...prev.feedback, refinedIdea: refined } : null
      }));
    } catch (err: any) {
      setState(prev => ({ ...prev, isImproving: false, error: "Could not refine idea." }));
    }
  };

  const handleGoGlobal = async (region: TargetRegion) => {
    if (!state.feedback) return;
    if (state.feedback.globalFeedback?.[region]) return;

    setState(prev => ({ ...prev, isGoingGlobal: true, error: null }));
    try {
      const globalData = await generateGlobalFeedback(state.pitch, state.feedback.totalEstimatedBudget, region);
      setState(prev => ({
        ...prev,
        isGoingGlobal: false,
        feedback: prev.feedback ? {
          ...prev.feedback,
          globalFeedback: {
            ...(prev.feedback.globalFeedback || {}),
            [region]: globalData
          }
        } : null
      }));
    } catch (err: any) {
      setState(prev => ({ ...prev, isGoingGlobal: false, error: "Global expansion analysis failed." }));
    }
  };

  const handleVisualize = async () => {
    if (!state.feedback) return;
    setState(prev => ({ ...prev, isVisualizing: true, error: null }));
    try {
      const visuals = await generateVisionBoard(state.pitch);
      setState(prev => ({
        ...prev,
        isVisualizing: false,
        feedback: prev.feedback ? { ...prev.feedback, visuals } : null
      }));
    } catch (err: any) {
      setState(prev => ({ ...prev, isVisualizing: false, error: "Visualization generation failed." }));
    }
  };

  const isHype = state.persona === PersonaType.HYPE_MAN;
  const isLoggedOut = !state.user;

  return (
    <div className="min-h-screen relative bg-[#010410] overflow-x-hidden flex flex-col selection:bg-indigo-500/30">
      
      {/* THE CINEMATIC BHARAT STAGE */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        {/* Deep Field Gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_#0a0f2b_0%,_#010410_100%)]"></div>

        {/* Global Lighting Orbs */}
        <div className="absolute top-[-10%] left-[-5%] w-[80vw] h-[80vw] bg-indigo-600/10 blur-[250px] rounded-full animate-pulse opacity-30"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[70vw] h-[70vw] bg-red-600/10 blur-[250px] rounded-full animate-pulse opacity-30" style={{ animationDelay: '3s' }}></div>
        
        {/* Structural Grid */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ 
          backgroundImage: `
            linear-gradient(to right, #ffffff 1px, transparent 1px),
            linear-gradient(to bottom, #ffffff 1px, transparent 1px)
          `,
          backgroundSize: '100px 100px'
        }}></div>

        {/* --- HIGH-TECH INDIA MAP SILHOUETTE --- */}
        <div className={`absolute inset-0 flex items-center justify-center opacity-[0.02] transition-all duration-1000 ${isLoggedOut ? 'opacity-[0.05] scale-110' : 'opacity-[0.02] scale-100'}`}>
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-[85vw] h-[85vw] text-white fill-none stroke-current stroke-[0.1] animate-pulse-slow">
             <path d="M100 20 L110 30 L125 35 L135 45 L145 60 L140 80 L145 95 L135 110 L145 130 L130 150 L115 160 L100 180 L85 160 L70 150 L55 130 L65 110 L55 95 L60 80 L55 60 L65 45 L75 35 L90 30 Z" />
             <circle cx="100" cy="100" r="45" className="opacity-10" />
             <path d="M50 100 L150 100 M100 50 L100 150" className="opacity-5" />
          </svg>
        </div>

        {/* --- HIGH-IMPACT STARTUP BHARAT BACKGROUND TEXT --- */}
        <div className="absolute inset-0 flex flex-col items-center justify-center select-none overflow-hidden">
          <div className={`relative transform animate-breathing transition-all duration-1000 ${isLoggedOut ? 'opacity-[0.25] scale-105' : 'opacity-[0.12] scale-95'}`}>
             
             {/* Massive Glowing Aura for "BHARAT" */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-r from-orange-500/10 via-white/5 to-emerald-500/10 blur-[120px] rounded-full animate-pulse"></div>

             {/* Outlined "STARTUP" */}
             <h2 className="text-[20vw] font-black leading-none tracking-[-0.08em] text-transparent stroke-white stroke-[3px] select-none" 
                 style={{ WebkitTextStroke: '2px rgba(255,255,255,0.3)' }}>
               STARTUP
             </h2>

             {/* Metallic Glowing "BHARAT" */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[10%] w-full text-center">
               <h2 className="text-[28vw] font-black leading-none tracking-[-0.1em] bg-clip-text text-transparent bg-gradient-to-br from-orange-500 via-white to-emerald-500 bg-[length:200%_200%] animate-shimmer filter drop-shadow-[0_0_40px_rgba(255,255,255,0.25)]">
                 BHARAT
               </h2>
             </div>
          </div>
        </div>

        {/* Focal Scanline Effect */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/[0.04] to-transparent h-[6px] animate-scanline"></div>

        {/* Vertical Architectural Lines */}
        <div className="absolute top-0 left-[12%] w-[1px] h-full bg-gradient-to-b from-transparent via-white/10 to-transparent"></div>
        <div className="absolute top-0 right-[12%] w-[1px] h-full bg-gradient-to-b from-transparent via-white/10 to-transparent"></div>

        {/* Dynamic Atmosphere Tint */}
        {state.user && (
          <div className={`absolute inset-0 transition-all duration-1000 ${
            isHype ? "bg-indigo-600/10" : "bg-red-600/10"
          }`}></div>
        )}

        {/* Texture & Noise Layer */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.15] mix-blend-overlay"></div>
        
        {/* Floating Particle Dust */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(30)].map((_, i) => (
            <div 
              key={i}
              className="absolute w-1.5 h-1.5 bg-white/10 rounded-full animate-float"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDuration: `${15 + Math.random() * 25}s`,
                animationDelay: `${Math.random() * 10}s`
              }}
            ></div>
          ))}
        </div>
      </div>

      {/* Main UI Container */}
      {!state.user ? (
        <Login onLogin={handleLogin} />
      ) : (
        <div className="max-w-4xl mx-auto pt-6 flex-grow w-full relative z-10 px-4">
          <div className="flex justify-between items-center mb-12">
            <div className="flex items-center gap-4">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
                <div className="relative w-12 h-12 rounded-full bg-slate-800/80 flex items-center justify-center text-indigo-400 font-black border border-white/10 shadow-2xl backdrop-blur-md text-xl">
                  {state.user.name[0]}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-0.5">Session: {isHype ? 'Visionary' : 'Critic'}</div>
                <div className="text-base font-bold text-white flex items-center gap-2">
                  {state.user.name} 
                  <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse"></span>
                </div>
              </div>
            </div>
            <button onClick={handleLogout} className="text-[10px] font-black text-slate-500 hover:text-white transition-all uppercase tracking-[0.3em] bg-white/5 px-6 py-2.5 rounded-full border border-white/10 hover:border-red-500/30 hover:bg-red-500/5 backdrop-blur-md">Secure Exit</button>
          </div>

          <Header persona={state.persona} />
          
          <div className="flex flex-col md:flex-row gap-6 items-center justify-center mb-12 max-w-2xl mx-auto">
            <div className="w-full">
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-3 text-center opacity-70">Neural Processor</div>
              <PersonaToggle persona={state.persona} onToggle={handleTogglePersona} />
            </div>
            <div className="w-full">
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-3 text-center opacity-70">Growth Engine</div>
              <div className="flex justify-center p-1.5 bg-slate-900/50 backdrop-blur-xl rounded-2xl w-full border border-white/10 shadow-inner">
                <button
                  onClick={() => handleToggleBudget(BudgetLevel.LEAN)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all duration-300 ${
                    state.budgetLevel === BudgetLevel.LEAN 
                      ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/20" 
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <span className="text-lg">🪙</span>
                  <span className="font-bold text-xs">Lean</span>
                </button>
                <button
                  onClick={() => handleToggleBudget(BudgetLevel.AGGRESSIVE)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all duration-300 ${
                    state.budgetLevel === BudgetLevel.AGGRESSIVE 
                      ? "bg-amber-600 text-white shadow-lg shadow-amber-500/20" 
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <span className="text-lg">💎</span>
                  <span className="font-bold text-xs">Aggressive</span>
                </button>
              </div>
            </div>
          </div>

          <div className="relative group">
            <div className={`absolute -inset-1 rounded-[2.5rem] blur-2xl opacity-10 group-hover:opacity-30 transition duration-1000 ${isHype ? "bg-indigo-500" : "bg-red-500"}`}></div>
            <div className="relative glass p-10 md:p-14 rounded-[2.5rem] border border-white/10 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)] overflow-hidden">
              <textarea
                value={state.pitch}
                onChange={handlePitchChange}
                placeholder="What's the vision, founder? Pour it out..."
                className="w-full h-56 bg-transparent text-white text-3xl font-light tracking-tight resize-none outline-none placeholder:text-slate-800 leading-[1.3] custom-scrollbar selection:bg-indigo-500/40"
              />
              <div className="flex flex-col md:flex-row items-center justify-between gap-8 mt-10">
                <div className="flex items-center gap-4">
                  <div className={`w-2.5 h-2.5 rounded-full ${isHype ? "bg-indigo-500 shadow-indigo-500/50" : "bg-red-500 shadow-red-500/50"} animate-pulse`}></div>
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Status</p>
                    <p className="text-xs font-bold text-white uppercase tracking-widest">
                      {state.budgetLevel === BudgetLevel.LEAN ? "Lean Ops Calibrated" : "Scale Protocol Active"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleAnalyze}
                  disabled={state.isLoading}
                  className={`w-full md:w-auto px-16 py-6 rounded-2xl font-black text-white text-xl tracking-tighter transition-all transform active:scale-[0.97] hover:scale-[1.03] disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden ${
                    isHype ? "gradient-hype shadow-2xl shadow-indigo-500/40" : "gradient-shark shadow-2xl shadow-red-500/40"
                  }`}
                >
                  <span className="relative z-10 flex items-center gap-3">
                    {state.isLoading ? "PROCESSING..." : (isHype ? "INITIATE VISION" : "START ROAST")}
                    {!state.isLoading && <span className="text-2xl">{isHype ? "✨" : "🔥"}</span>}
                  </span>
                  <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                </button>
              </div>
            </div>
          </div>

          {state.error && <div className="mt-10 p-8 rounded-3xl bg-red-950/20 border border-red-500/40 text-red-400 text-center font-black animate-in fade-in slide-in-from-top-4 uppercase tracking-[0.2em] text-xs backdrop-blur-xl">{state.error}</div>}

          {state.feedback && (
            <FeedbackDisplay 
              feedback={state.feedback} 
              persona={state.persona} 
              onRefine={handleRefineIdea}
              onGoGlobal={handleGoGlobal}
              onVisualize={handleVisualize}
              isImproving={state.isImproving}
              isGoingGlobal={state.isGoingGlobal}
              isVisualizing={state.isVisualizing}
            />
          )}

          {!state.feedback && !state.isLoading && (
            <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 pb-20">
              <div className="group glass p-10 rounded-[2rem] text-center border-white/5 hover:border-indigo-500/30 transition-all duration-700 hover:bg-white/5 cursor-default relative overflow-hidden">
                <div className="text-4xl mb-6 group-hover:scale-110 transition-transform duration-500">🌍</div>
                <h4 className="font-black text-white text-xs uppercase tracking-[0.3em] mb-4">Global Intelligence</h4>
                <p className="text-slate-500 text-xs leading-relaxed font-medium">Cross-border analysis for US, EU & SEA market penetration.</p>
                <div className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-500/20 group-hover:bg-indigo-500 transition-colors"></div>
              </div>
              <div className="group glass p-10 rounded-[2rem] text-center border-white/5 hover:border-purple-500/30 transition-all duration-700 hover:bg-white/5 cursor-default relative overflow-hidden">
                <div className="text-4xl mb-6 group-hover:scale-110 transition-transform duration-500">🖼️</div>
                <h4 className="font-black text-white text-xs uppercase tracking-[0.3em] mb-4">Neural Vision</h4>
                <p className="text-slate-500 text-xs leading-relaxed font-medium">Render cinematic prototypes and branding mockups instantly.</p>
                <div className="absolute bottom-0 left-0 w-full h-[2px] bg-purple-500/20 group-hover:bg-purple-500 transition-colors"></div>
              </div>
              <div className="group glass p-10 rounded-[2rem] text-center border-white/5 hover:border-red-500/30 transition-all duration-700 hover:bg-white/5 cursor-default relative overflow-hidden">
                <div className="text-4xl mb-6 group-hover:scale-110 transition-transform duration-500">🛡️</div>
                <h4 className="font-black text-white text-xs uppercase tracking-[0.3em] mb-4">Capital Defense</h4>
                <p className="text-slate-500 text-xs leading-relaxed font-medium">Stress-test your unit economics against ruthless market sharks.</p>
                <div className="absolute bottom-0 left-0 w-full h-[2px] bg-red-500/20 group-hover:bg-red-500 transition-colors"></div>
              </div>
            </div>
          )}
        </div>
      )}

      <footer className="w-full py-16 mt-auto text-center border-t border-white/10 bg-[#010410]/80 backdrop-blur-xl relative z-10">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.6em] mb-6 opacity-60">Architectural Supervision</p>
          <div className="flex flex-wrap justify-center gap-6 md:gap-12">
            {['Akshar', 'Ishant', 'Ayush', 'Avinash'].map((name) => (
              <div key={name} className="relative group">
                <span className="text-slate-400 text-sm font-black tracking-widest uppercase transition-all group-hover:text-white cursor-default">
                  {name}
                </span>
                <div className="absolute -bottom-1 left-0 w-0 h-[1px] bg-gradient-to-r from-indigo-500 to-red-500 group-hover:w-full transition-all duration-500"></div>
              </div>
            ))}
          </div>
          <p className="mt-12 text-slate-800 text-[8px] font-black uppercase tracking-[1em] select-none">
            Built for the Bharat Renaissance
          </p>
        </div>
      </footer>
      
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); opacity: 0; }
          10% { opacity: 0.4; }
          90% { opacity: 0.4; }
          50% { transform: translateY(-120px) translateX(30px); }
        }
        @keyframes breathing {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.08); }
        }
        @keyframes shimmer {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes scanline {
          0% { top: -150%; }
          100% { top: 250%; }
        }
        @keyframes pulse-slow {
          0%, 100% { transform: scale(1); opacity: 0.04; }
          50% { transform: scale(1.03); opacity: 0.08; }
        }
        .animate-float {
          animation: float linear infinite;
        }
        .animate-breathing {
          animation: breathing 10s ease-in-out infinite;
        }
        .animate-scanline {
          animation: scanline 8s linear infinite;
        }
        .animate-shimmer {
          animation: shimmer 12s ease infinite;
        }
        .animate-pulse-slow {
          animation: pulse-slow 15s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default App;
