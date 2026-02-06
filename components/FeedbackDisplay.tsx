
import React, { useState } from 'react';
import { FeedbackResponse, PersonaType, TargetRegion } from '../types';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

interface FeedbackDisplayProps {
  feedback: FeedbackResponse;
  persona: PersonaType;
  onRefine: () => void;
  onGoGlobal: (region: TargetRegion) => void;
  onVisualize: () => void;
  isImproving: boolean;
  isGoingGlobal: boolean;
  isVisualizing: boolean;
}

const FeedbackDisplay: React.FC<FeedbackDisplayProps> = ({ 
  feedback, 
  persona, 
  onRefine, 
  onGoGlobal,
  onVisualize,
  isImproving,
  isGoingGlobal,
  isVisualizing
}) => {
  const isHype = persona === PersonaType.HYPE_MAN;
  const [selectedRegion, setSelectedRegion] = useState<TargetRegion | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const exportPDF = async () => {
    setIsExporting(true);
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    
    // Theme Colors
    const primaryColor = isHype ? [99, 102, 241] : [239, 68, 68];
    const secondaryColor = [30, 41, 59];
    const accentColor = isHype ? [168, 85, 247] : [153, 27, 27];

    const addFooter = (pageNum: number) => {
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`PitchPal | Confidential Startup Memo`, margin, pageHeight - 10);
      doc.text(`Page ${pageNum}`, pageWidth - margin - 10, pageHeight - 10);
    };

    const addSectionHeader = (text: string, y: number) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(text.toUpperCase(), margin, y);
      doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setLineWidth(0.5);
      doc.line(margin, y + 2, margin + 40, y + 2);
    };

    // PAGE 1: COVER
    doc.setFillColor(15, 23, 42); 
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    
    // Branding Bar
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, pageWidth, 5, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(50);
    doc.setFont('helvetica', 'bold');
    doc.text('PITCH', margin, 70);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text('PAL', margin + 62, 70);
    
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(12);
    doc.text('PRIVATE INVESTMENT MEMORANDUM', margin, 85);
    doc.text(`DATE: ${new Date().toLocaleDateString()}`, margin, 92);

    doc.setFillColor(255, 255, 255, 0.05);
    doc.roundedRect(margin, 140, pageWidth - (margin * 2), 100, 5, 5, 'F');
    
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(14);
    doc.text('EXECUTIVE VISION', margin + 10, 155);
    
    doc.setTextColor(220, 220, 220);
    doc.setFontSize(11);
    const splitVision = doc.splitTextToSize(feedback.visionStatement, pageWidth - (margin * 2) - 20);
    doc.text(splitVision, margin + 10, 165);

    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(10);
    doc.text(`STRATEGY: ${isHype ? 'VISIONARY GROWTH' : 'CRITICAL RISK ASSESSMENT'}`, margin + 10, 220);

    // PAGE 2: ANALYSIS
    doc.addPage();
    addFooter(2);
    addSectionHeader('Strategic Analysis', 30);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    const splitAnalysis = doc.splitTextToSize(feedback.analysis, pageWidth - (margin * 2));
    doc.text(splitAnalysis, margin, 45);

    // PAGE 3: CAPITAL ALLOCATION (BUDGET)
    doc.addPage();
    addFooter(3);
    addSectionHeader('Capital Allocation Plan', 30);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Total Estimated Funding Required: ${feedback.totalEstimatedBudget}`, margin, 42);

    (doc as any).autoTable({
      startY: 50,
      head: [['Category', 'Allocation (INR)', 'Strategic Rationale']],
      body: feedback.budgetBreakdown.map(item => [item.category, item.amount, item.description]),
      theme: 'grid',
      headStyles: { fillColor: primaryColor },
      styles: { fontSize: 9, cellPadding: 5 },
      columnStyles: {
        0: { fontStyle: 'bold', width: 40 },
        1: { width: 35 },
        2: { width: 'auto' }
      }
    });

    // PAGE 4: ROADMAP & COMPETITORS
    doc.addPage();
    addFooter(4);
    addSectionHeader('Execution Roadmap', 30);

    (doc as any).autoTable({
      startY: 40,
      head: [['Timeline', 'Strategic Objective', 'Success Metric (KPI)']],
      body: feedback.milestones.map(m => [m.timeline, m.task, m.successMetric]),
      theme: 'striped',
      headStyles: { fillColor: secondaryColor },
      styles: { fontSize: 8 }
    });

    const roadmapBottom = (doc as any).lastAutoTable.finalY || 100;

    addSectionHeader('Competitive Landscape', roadmapBottom + 20);
    
    (doc as any).autoTable({
      startY: roadmapBottom + 30,
      head: [['Competitor', 'Competitive Edge (Advantage)']],
      body: feedback.competitors?.map(c => [c.name, c.advantage]) || [['No data', 'No data']],
      theme: 'plain',
      headStyles: { textColor: primaryColor, fontStyle: 'bold' },
      styles: { fontSize: 9 }
    });

    // PAGE 5: APPENDIX
    if (feedback.sources && feedback.sources.length > 0) {
      doc.addPage();
      addFooter(5);
      addSectionHeader('Market References & Citations', 30);
      
      let sourceY = 45;
      feedback.sources.forEach((source, i) => {
        doc.setFontSize(9);
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text(`[${i + 1}] ${source.title}`, margin, sourceY);
        doc.setTextColor(100, 100, 100);
        doc.setFontSize(8);
        doc.text(source.uri, margin, sourceY + 5);
        sourceY += 15;
      });
    }

    doc.save(`PitchPal_Memorandum_${new Date().getTime()}.pdf`);
    setIsExporting(false);
  };

  return (
    <div className="space-y-8 mt-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      
      {/* Action Toolbar */}
      <div className="flex flex-col md:flex-row gap-4">
        <button 
          onClick={exportPDF}
          disabled={isExporting}
          className={`flex-1 py-6 rounded-3xl bg-white/5 border border-white/10 text-white font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-white/10 transition-all group overflow-hidden shadow-2xl ${isExporting ? 'opacity-50 cursor-wait' : ''}`}
        >
          {isExporting ? "ARCHITECTING MEMORANDUM..." : "GENERATE INVESTMENT MEMO"}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
        </button>
      </div>

      <div className="space-y-4">
        {/* GOLDEN PIVOT (EVOLUTION) */}
        {feedback.refinedIdea && (
          <div className="relative group animate-in slide-in-from-top-6 duration-700">
            <div className="absolute -inset-1 bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 rounded-[2.5rem] blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
            <div className="relative glass p-8 md:p-12 rounded-[2.5rem] border-2 border-amber-500/30 bg-amber-500/5 overflow-hidden">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 flex items-center justify-center text-3xl animate-bounce shadow-[0_0_20px_rgba(245,158,11,0.3)]">💡</div>
                <div>
                  <h3 className="text-xs font-black text-amber-500 uppercase tracking-[0.4em] mb-1">Billion Dollar Evolution</h3>
                  <h2 className="text-2xl font-black text-white uppercase tracking-tight">The Golden Pivot</h2>
                </div>
              </div>
              <p className="text-xl md:text-2xl text-slate-100 leading-relaxed font-medium italic tracking-tight">"{feedback.refinedIdea}"</p>
            </div>
          </div>
        )}

        {/* VISION OF THE IDEA (NEW SECTION) */}
        <div className="relative group animate-in slide-in-from-left-8 duration-1000">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 rounded-[2.5rem] blur opacity-10 group-hover:opacity-30 transition duration-1000"></div>
          <div className="relative glass p-10 md:p-14 rounded-[2.5rem] border border-white/10 overflow-hidden bg-slate-900/30 backdrop-blur-3xl">
            <div className="absolute top-0 right-0 p-10 opacity-5">
              <svg viewBox="0 0 24 24" className="w-40 h-40 text-white fill-current">
                <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71L12 2z" />
              </svg>
            </div>
            <div className="flex items-center gap-5 mb-8">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-3xl shadow-[0_0_30px_rgba(99,102,241,0.2)] animate-pulse">✨</div>
              <div>
                <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.5em] mb-1">The Core Essence</h3>
                <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Vision of the Idea</h2>
              </div>
            </div>
            <p className="text-2xl md:text-3xl text-slate-100 leading-[1.3] font-light tracking-tight italic">
              "{feedback.visionStatement}"
            </p>
            <div className="mt-10 pt-8 border-t border-white/5 flex items-center justify-between">
              <div className="flex gap-2">
                <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                <div className="w-2 h-2 rounded-full bg-indigo-500/50"></div>
                <div className="w-2 h-2 rounded-full bg-indigo-500/20"></div>
              </div>
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.4em]">Strategic Focal Point</span>
            </div>
          </div>
        </div>

        {/* Competitor Ghost Hunting Section */}
        {feedback.competitors && feedback.competitors.length > 0 && (
          <div className="relative group animate-in slide-in-from-right-8 duration-700">
            <div className="absolute -inset-1 bg-gradient-to-r from-slate-500 via-slate-700 to-slate-900 rounded-[2.5rem] blur opacity-10 group-hover:opacity-30 transition duration-1000"></div>
            <div className="relative glass p-10 rounded-[2.5rem] border border-white/5 overflow-hidden bg-slate-950/20">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(255,255,255,0.05)]">👻</div>
                <div>
                  <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-1">Reality Reconnaissance</h3>
                  <h2 className="text-2xl font-black text-white uppercase tracking-tight">Competitor Ghost Hunting</h2>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {feedback.competitors.map((ghost, gIdx) => (
                  <a key={gIdx} href={ghost.link.startsWith('http') ? ghost.link : `https://${ghost.link}`} target="_blank" rel="noopener noreferrer" className="p-6 bg-white/5 rounded-3xl border border-white/5 hover:border-white/20 hover:scale-[1.02] transition-all group/ghost">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="text-lg font-black text-white group-hover/ghost:text-indigo-400 transition-colors">{ghost.name}</h4>
                      <svg className="w-4 h-4 text-slate-600 group-hover/ghost:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                    </div>
                    <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2 opacity-60">Haunting Advantage:</p>
                    <p className="text-slate-300 text-sm leading-relaxed italic">"{ghost.advantage}"</p>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Action Grid */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="relative group h-full">
             {!feedback.visuals ? (
                <button onClick={onVisualize} disabled={isVisualizing} className="w-full h-full py-6 rounded-3xl bg-purple-500/10 border border-purple-500/30 text-purple-400 font-bold flex items-center justify-center gap-3 hover:bg-purple-500/20 transition-all group overflow-hidden relative">
                  <span className="text-2xl">{isVisualizing ? "🌀" : "🎨"}</span>
                  {isVisualizing ? "NEURAL RENDERING..." : "VISUALIZE CONCEPT"}
                </button>
             ) : (
                <div className="glass h-full p-6 rounded-3xl border-2 border-purple-500/30 bg-purple-500/5 flex flex-col items-center justify-center gap-2">
                  <span className="text-2xl">🖼️</span>
                  <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Vision Board Ready</span>
                  <button onClick={() => document.getElementById('vision-board')?.scrollIntoView({ behavior: 'smooth' })} className="text-[10px] text-white underline underline-offset-4 opacity-60 hover:opacity-100">View Gallery</button>
                </div>
             )}
          </div>

          <div className="glass p-6 rounded-3xl border-indigo-500/20 bg-indigo-500/5 relative overflow-hidden group">
            <div className="flex justify-between items-center mb-4">
               <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">🌍 Global Expansion</h3>
            </div>
            <div className="flex gap-1">
              {Object.values(TargetRegion).map((region) => (
                <button key={region} onClick={() => { setSelectedRegion(region); onGoGlobal(region); }} disabled={isGoingGlobal} className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase transition-all ${selectedRegion === region ? "bg-indigo-500 text-white" : "bg-white/5 text-slate-400 hover:bg-white/10"}`}>
                  {region === TargetRegion.US ? "US" : region === TargetRegion.EU ? "EU" : "SEA"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* DETAILED TRACTION ROADMAP */}
      <div className="glass p-10 rounded-[2.5rem] relative overflow-hidden border border-white/5 shadow-2xl bg-slate-900/10">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-indigo-500 to-purple-500 opacity-30"></div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-emerald-500/10 rounded-2xl text-emerald-500 text-3xl shadow-[0_0_20px_rgba(16,185,129,0.1)]">📈</div>
            <div>
              <h3 className="text-sm font-black text-emerald-500 uppercase tracking-[0.4em] mb-1">Growth Trajectory</h3>
              <h2 className="text-3xl font-black text-white uppercase tracking-tight">The Execution Roadmap</h2>
            </div>
          </div>
        </div>
        <div className="relative space-y-6">
          <div className="absolute left-[27px] top-4 bottom-4 w-[2px] bg-gradient-to-b from-emerald-500/30 via-indigo-500/30 to-purple-500/30 hidden md:block opacity-50"></div>
          {feedback.milestones.map((milestone, idx) => (
            <div key={idx} className="relative flex flex-col md:flex-row gap-6 md:gap-10 items-start md:items-stretch group">
              <div className="flex-shrink-0 w-14 h-14 rounded-full bg-slate-950 border-2 border-slate-800 flex items-center justify-center z-10 shadow-2xl group-hover:border-emerald-500/50 transition-colors duration-500">
                <div className="text-[10px] font-black text-emerald-400 uppercase">Step {idx + 1}</div>
              </div>
              <div className="flex-grow p-8 bg-white/[0.03] rounded-[2rem] border border-white/5 group-hover:border-emerald-500/20 group-hover:bg-white/[0.05] transition-all duration-700">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <span className="text-xs font-black text-slate-500 uppercase tracking-[0.3em]">{milestone.timeline}</span>
                  <div className="px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 text-[9px] font-black uppercase tracking-widest border border-emerald-500/20">KPI: {milestone.successMetric}</div>
                </div>
                <p className="text-slate-100 text-xl font-medium leading-relaxed italic tracking-tight">"{milestone.task}"</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Final Analysis (Roasted/Hyped) */}
      <div className={`glass p-10 rounded-[2.5rem] relative overflow-hidden border-t-2 ${isHype ? "border-indigo-500/50 shadow-[0_20px_50px_rgba(99,102,241,0.1)]" : "border-red-500/50 shadow-[0_20px_50px_rgba(239,68,68,0.1)]"}`}>
        <p className="text-slate-200 leading-relaxed text-xl whitespace-pre-wrap italic font-medium">"{feedback.analysis}"</p>
      </div>

      {/* Vision Board Gallery */}
      <div id="vision-board" className="mt-12">
        {feedback.visuals && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { img: feedback.visuals.landingPage, label: "Landing Page" },
              { img: feedback.visuals.logo, label: "Brand Identity" },
              { img: feedback.visuals.actionShot, label: "Real-World Context" }
            ].map((item, i) => (
              <div key={i} className="group relative glass rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl">
                <div className="aspect-[16/9] w-full bg-slate-800 overflow-hidden">
                  <img src={item.img} alt={item.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                </div>
                <div className="p-8 bg-gradient-to-t from-slate-950 to-transparent">
                  <h4 className="text-sm font-black text-purple-400 uppercase tracking-widest mb-1">{item.label}</h4>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Slogans or Risks */}
      <div className="glass p-10 rounded-[2.5rem] border border-white/5 shadow-xl">
        <h3 className={`text-xl font-black mb-8 uppercase tracking-[0.2em] ${isHype ? "text-indigo-400" : "text-red-500"}`}>{isHype ? "🚀 Marketing Fire" : "⚠️ Critical Lethal Risks"}</h3>
        <ul className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {feedback.slogans.map((item, idx) => (
            <li key={idx} className="flex items-start gap-4 p-5 bg-white/5 rounded-2xl border border-white/10">{item}</li>
          ))}
        </ul>
      </div>

      {/* Financial Blueprint */}
      <div className="glass p-10 rounded-[2.5rem] border border-white/5 shadow-2xl bg-slate-900/20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <h2 className="text-4xl font-black text-white uppercase tracking-tight">Financial Blueprint</h2>
          <div className="text-5xl font-black text-white tracking-tighter tabular-nums">{feedback.totalEstimatedBudget}</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {feedback.budgetBreakdown.map((item, idx) => (
            <div key={idx} className="p-6 bg-slate-950/40 rounded-3xl border border-white/5">
              <div className="flex justify-between items-start mb-4">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.category}</div>
                <div className="text-lg font-mono font-black text-emerald-400">{item.amount}</div>
              </div>
              <p className="text-slate-400 text-sm italic">"{item.description}"</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FeedbackDisplay;
