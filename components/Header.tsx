
import React from 'react';
import { PersonaType } from '../types';

interface HeaderProps {
  persona: PersonaType;
}

const Header: React.FC<HeaderProps> = ({ persona }) => {
  const isHype = persona === PersonaType.HYPE_MAN;

  return (
    <header className="py-8 px-4 text-center">
      <div className="inline-block px-3 py-1 rounded-full bg-slate-800 text-xs font-bold tracking-widest uppercase mb-4 text-slate-400 border border-slate-700">
        Startup Sanity Check
      </div>
      <h1 className="text-4xl md:text-6xl font-black mb-4">
        Pitch<span className={isHype ? "text-indigo-400" : "text-red-500"}>Pal</span>
      </h1>
      <p className="text-slate-400 max-w-2xl mx-auto text-lg">
        {isHype 
          ? "The only assistant who thinks your every thought is a billion-dollar exit."
          : "Brutal honesty for your business brainfarts. Get roasted or get real."}
      </p>
    </header>
  );
};

export default Header;
