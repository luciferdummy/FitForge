import React from 'react';
import {
  FileText,
  Search,
  CheckCircle2,
  XCircle,
  Sparkles,
  History,
  Puzzle,
  Briefcase,
  Layers,
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  hasBaseResume: boolean;
  hasCapturedJob: boolean;
  hasAnalysis: boolean;
  hasTailored: boolean;
  isQualified: boolean | null;
  onOpenExtensionModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  hasBaseResume,
  hasCapturedJob,
  hasAnalysis,
  hasTailored,
  isQualified,
  onOpenExtensionModal,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('scanner')}>
            <div className="p-2 bg-indigo-600 rounded-xl shadow-inner flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-indigo-100" />
            </div>
            <div>
              <div className="font-bold text-lg tracking-tight flex items-center gap-2">
                JobMatch <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300 border border-indigo-400/30">AI Extension</span>
              </div>
              <p className="text-xs text-slate-400">Capture • Quality Check • Auto-Tailor</p>
            </div>
          </div>

          {/* Nav Tabs */}
          <nav className="hidden md:flex items-center space-x-1">
            <button
              onClick={() => setActiveTab('resume')}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center space-x-2 ${
                activeTab === 'resume'
                  ? 'bg-slate-800 text-indigo-400 border border-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Base Resume</span>
              {hasBaseResume && <span className="w-2 h-2 rounded-full bg-emerald-400" />}
            </button>

            <button
              onClick={() => setActiveTab('scanner')}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center space-x-2 ${
                activeTab === 'scanner'
                  ? 'bg-slate-800 text-indigo-400 border border-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>Job Link Capture</span>
              {hasCapturedJob && <span className="w-2 h-2 rounded-full bg-sky-400" />}
            </button>

            <button
              onClick={() => setActiveTab('analyzer')}
              disabled={!hasCapturedJob || !hasBaseResume}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center space-x-2 ${
                activeTab === 'analyzer'
                  ? 'bg-slate-800 text-indigo-400 border border-slate-700'
                  : !hasCapturedJob || !hasBaseResume
                  ? 'text-slate-600 cursor-not-allowed'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Match Analysis</span>
              {hasAnalysis && (
                isQualified ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-rose-400" />
                )
              )}
            </button>

            <button
              onClick={() => setActiveTab('tailored')}
              disabled={!hasTailored}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center space-x-2 ${
                activeTab === 'tailored'
                  ? 'bg-indigo-600 text-white shadow'
                  : !hasTailored
                  ? 'text-slate-600 cursor-not-allowed'
                  : 'bg-indigo-950/70 text-indigo-300 hover:bg-indigo-900 border border-indigo-800/60'
              }`}
            >
              <Sparkles className="w-4 h-4 text-indigo-300" />
              <span>Tailored Resume</span>
              {hasTailored && <span className="px-1.5 py-0.2 text-[10px] bg-emerald-500 text-slate-950 font-bold rounded-full">Ready</span>}
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center space-x-2 ${
                activeTab === 'history'
                  ? 'bg-slate-800 text-indigo-400 border border-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <History className="w-4 h-4" />
              <span>Applications</span>
            </button>
          </nav>

          {/* Extension Trigger Action */}
          <div className="flex items-center space-x-3">
            <button
              onClick={onOpenExtensionModal}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-slate-950 flex items-center space-x-1.5 shadow-md transition-transform active:scale-95"
            >
              <Puzzle className="w-4 h-4 text-slate-950" />
              <span>Extension Simulator</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <div className="flex md:hidden border-t border-slate-800 py-2 overflow-x-auto space-x-1 no-scrollbar">
          <button
            onClick={() => setActiveTab('resume')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
              activeTab === 'resume' ? 'bg-indigo-600 text-white' : 'text-slate-400'
            }`}
          >
            Base Resume
          </button>
          <button
            onClick={() => setActiveTab('scanner')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
              activeTab === 'scanner' ? 'bg-indigo-600 text-white' : 'text-slate-400'
            }`}
          >
            Capture Job
          </button>
          <button
            onClick={() => setActiveTab('analyzer')}
            disabled={!hasCapturedJob || !hasBaseResume}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
              activeTab === 'analyzer' ? 'bg-indigo-600 text-white' : 'text-slate-400 disabled:opacity-50'
            }`}
          >
            Match Check
          </button>
          <button
            onClick={() => setActiveTab('tailored')}
            disabled={!hasTailored}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
              activeTab === 'tailored' ? 'bg-indigo-600 text-white' : 'text-slate-400 disabled:opacity-50'
            }`}
          >
            Tailored Resume
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
              activeTab === 'history' ? 'bg-indigo-600 text-white' : 'text-slate-400'
            }`}
          >
            History
          </button>
        </div>
      </div>
    </header>
  );
};
