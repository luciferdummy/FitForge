import React, { useState } from 'react';
import {
  X,
  Globe,
  Puzzle,
  Sparkles,
  Download,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { JobRequirements } from '../types';
import { sampleJobPostings } from '../data/sampleJobs';

interface ExtensionWidgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCaptureJob: (job: JobRequirements) => void;
  onAnalyzeAndTailor: (job: JobRequirements) => void;
}

export const ExtensionWidgetModal: React.FC<ExtensionWidgetModalProps> = ({
  isOpen,
  onClose,
  onCaptureJob,
  onAnalyzeAndTailor,
}) => {
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(0);
  const [currentUrl, setCurrentUrl] = useState<string>(
    sampleJobPostings[0].url || 'https://linkedin.com/jobs/view/nexus-senior-frontend-architect'
  );
  const [autoSaveEnabled, setAutoSaveEnabled] = useState<boolean>(true);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [extensionStatus, setExtensionStatus] = useState<
    'idle' | 'detected' | 'analyzing' | 'done'
  >('idle');

  if (!isOpen) return null;

  const activeJob = sampleJobPostings[selectedPresetIndex];

  const handleSelectJobPreset = (index: number) => {
    setSelectedPresetIndex(index);
    const job = sampleJobPostings[index];
    setCurrentUrl(job.url || `https://linkedin.com/jobs/view/${job.id}`);
    setExtensionStatus('detected');
  };

  const handleSimulateCapture = () => {
    setIsCapturing(true);
    setExtensionStatus('analyzing');
    setTimeout(() => {
      setIsCapturing(false);
      setExtensionStatus('done');
      onCaptureJob(activeJob);
    }, 900);
  };

  const handleDirectRun = () => {
    onAnalyzeAndTailor(activeJob);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Top Browser Bar Header */}
        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-rose-500/80" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
            <span className="text-xs text-slate-400 font-mono ml-2 hidden sm:inline">
              Browser Extension Simulation View
            </span>
          </div>

          <div className="flex-1 max-w-xl mx-4">
            <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300 font-mono flex items-center space-x-2 overflow-hidden">
              <Globe className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span className="truncate">{currentUrl}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Browser Content Area + Floating Extension Panel */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden bg-slate-950">
          {/* Simulated Webpage View (Left 7 Cols) */}
          <div className="lg:col-span-7 p-6 overflow-y-auto bg-slate-900 border-r border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs uppercase font-bold tracking-wider text-indigo-400 flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5" /> Simulated Active Job Page
              </span>
              <span className="text-xs text-slate-400">Select test scenario:</span>
            </div>

            {/* Scenario selector tabs */}
            <div className="grid grid-cols-3 gap-2 mb-6">
              {sampleJobPostings.map((job, idx) => (
                <button
                  key={job.id}
                  onClick={() => handleSelectJobPreset(idx)}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    selectedPresetIndex === idx
                      ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-sm'
                      : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <div className="text-xs font-bold truncate">{job.title}</div>
                  <div className="text-[11px] text-slate-400 truncate">{job.company}</div>
                  <div className="mt-1 flex items-center gap-1">
                    {idx === 0 && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Qualified Match
                      </span>
                    )}
                    {idx === 1 && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        Not Qualified
                      </span>
                    )}
                    {idx === 2 && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        High Fit
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Simulated Job Card Render */}
            <div className="bg-slate-950 rounded-xl p-5 border border-slate-800 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-bold text-white">{activeJob.title}</h2>
                  <p className="text-sm text-indigo-400 font-medium">{activeJob.company}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {activeJob.location} • {activeJob.jobType} • {activeJob.experienceLevel}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-950 text-indigo-300 border border-indigo-800">
                  {activeJob.company} Careers
                </span>
              </div>

              <div className="border-t border-slate-800 pt-3">
                <h4 className="text-xs font-semibold uppercase text-slate-400 tracking-wider mb-2">
                  Job Summary
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">{activeJob.summary}</p>
              </div>

              <div className="border-t border-slate-800 pt-3">
                <h4 className="text-xs font-semibold uppercase text-slate-400 tracking-wider mb-2">
                  Required Competencies & Skills
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {activeJob.requiredSkills.map((sk, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 bg-slate-800 text-slate-200 rounded text-xs border border-slate-700"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-800 pt-3">
                <h4 className="text-xs font-semibold uppercase text-slate-400 tracking-wider mb-2">
                  Mandatory Qualifications
                </h4>
                <ul className="text-xs text-slate-300 space-y-1 list-disc pl-4">
                  {activeJob.qualifications.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Extension Sidebar Widget View (Right 5 Cols) */}
          <div className="lg:col-span-5 p-6 bg-slate-950 flex flex-col justify-between space-y-6">
            <div>
              {/* Floating Extension Card Header */}
              <div className="bg-gradient-to-r from-indigo-900/50 to-slate-900 border border-indigo-500/30 p-4 rounded-xl mb-5 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none" />
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 bg-indigo-600 rounded-lg text-white shadow-md">
                    <Puzzle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base flex items-center gap-1.5">
                      JobMatch Extension <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    </h3>
                    <p className="text-xs text-slate-400">Chrome / Firefox Auto-Detector</p>
                  </div>
                </div>
              </div>

              {/* Status Banner */}
              <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 mb-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Extension Detection Status
                  </span>
                  <span className="flex items-center space-x-1 text-xs text-emerald-400 font-semibold bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800/40">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    <span>Active on Tab</span>
                  </span>
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="text-xs font-bold text-slate-200">
                    Target Detected: {activeJob.title}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Company: {activeJob.company} • Requirements Found: {activeJob.requiredSkills.length} skills
                  </div>
                </div>

                {/* Auto Save Toggle */}
                <div className="flex items-center justify-between pt-1">
                  <div className="text-xs text-slate-300 flex items-center gap-1.5">
                    <Download className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Auto-Save Tailored Resume to PC if Qualified</span>
                  </div>
                  <button
                    onClick={() => setAutoSaveEnabled(!autoSaveEnabled)}
                    className={`w-10 h-5 rounded-full transition-colors relative p-0.5 ${
                      autoSaveEnabled ? 'bg-indigo-600' : 'bg-slate-700'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white transition-transform ${
                        autoSaveEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Workflow Step Explanation */}
              <div className="space-y-2 text-xs text-slate-400 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/80">
                <div className="font-semibold text-slate-300 mb-1">How Extension Works:</div>
                <div className="flex items-start gap-2">
                  <div className="w-4 h-4 rounded-full bg-indigo-900 text-indigo-300 font-bold flex items-center justify-center text-[10px]">
                    1
                  </div>
                  <span>Reads requirements from active job webpage automatically</span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-4 h-4 rounded-full bg-indigo-900 text-indigo-300 font-bold flex items-center justify-center text-[10px]">
                    2
                  </div>
                  <span>Evaluates your base resume for core qualification fit</span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-4 h-4 rounded-full bg-indigo-900 text-indigo-300 font-bold flex items-center justify-center text-[10px]">
                    3
                  </div>
                  <span>
                    If <strong>NOT QUALIFIED</strong>, halts & flags specific missing requirements
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-4 h-4 rounded-full bg-indigo-900 text-indigo-300 font-bold flex items-center justify-center text-[10px]">
                    4
                  </div>
                  <span>
                    If <strong>QUALIFIED</strong>, tailors bullet points & saves tailored resume
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-4 border-t border-slate-800">
              <button
                onClick={handleDirectRun}
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all active:scale-[0.99]"
              >
                <Sparkles className="w-4 h-4" />
                <span>Run Quality Match & Auto-Tailor</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={handleSimulateCapture}
                disabled={isCapturing}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium rounded-xl border border-slate-700 flex items-center justify-center space-x-2 transition-all"
              >
                {isCapturing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                    <span>Capturing Job Data...</span>
                  </>
                ) : (
                  <>
                    <Puzzle className="w-4 h-4 text-indigo-400" />
                    <span>Capture to Main App View</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
