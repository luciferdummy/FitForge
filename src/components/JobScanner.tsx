import React, { useState } from 'react';
import {
  Search,
  Link,
  FileText,
  Sparkles,
  Building,
  MapPin,
  Clock,
  Briefcase,
  CheckCircle,
  ArrowRight,
  Puzzle,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { JobRequirements } from '../types';
import { sampleJobPostings } from '../data/sampleJobs';

interface JobScannerProps {
  capturedJob: JobRequirements | null;
  onJobCaptured: (job: JobRequirements) => void;
  onNextToAnalysis: () => void;
  onOpenExtensionModal: () => void;
}

export const JobScanner: React.FC<JobScannerProps> = ({
  capturedJob,
  onJobCaptured,
  onNextToAnalysis,
  onOpenExtensionModal,
}) => {
  const [jobUrl, setJobUrl] = useState<string>('');
  const [rawText, setRawText] = useState<string>('');
  const [mode, setMode] = useState<'url' | 'text'>('url');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleExtract = async () => {
    if (mode === 'url' && !jobUrl.trim()) {
      setError('Please paste a job link URL or select a sample preset.');
      return;
    }
    if (mode === 'text' && !rawText.trim()) {
      setError('Please paste job description text.');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/extract-job-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: mode === 'url' ? jobUrl : undefined,
          rawText: mode === 'text' ? rawText : undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to extract job details');
      }

      const extractedJob: JobRequirements = {
        id: `job-${Date.now()}`,
        title: data.job.title || 'Target Position',
        company: data.job.company || 'Target Company',
        location: data.job.location || 'Remote',
        jobType: data.job.jobType || 'Full-time',
        experienceLevel: data.job.experienceLevel || 'Mid-Senior',
        summary: data.job.summary || '',
        requiredSkills: data.job.requiredSkills || [],
        preferredSkills: data.job.preferredSkills || [],
        keyResponsibilities: data.job.keyResponsibilities || [],
        qualifications: data.job.qualifications || [],
        url: jobUrl || 'Direct Paste',
        capturedAt: new Date().toLocaleTimeString(),
      };

      onJobCaptured(extractedJob);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error parsing job link');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPreset = (preset: JobRequirements) => {
    onJobCaptured({
      ...preset,
      capturedAt: new Date().toLocaleTimeString(),
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Search className="w-4 h-4" />
            <span>Step 2: Job Requirements Capture</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
            Capture Online Job Link or Text
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Paste any online job link (LinkedIn, Indeed, Glassdoor, Greenhouse, Lever) or raw job text. The extension & scanner will extract required skills, qualifications, and core duties.
          </p>
        </div>

        <button
          onClick={onOpenExtensionModal}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-indigo-600 text-slate-950 font-bold text-xs flex items-center space-x-2 shadow-md hover:brightness-110 transition-all active:scale-95"
        >
          <Puzzle className="w-4 h-4 text-slate-950" />
          <span>Launch Extension Simulator</span>
        </button>
      </div>

      {/* Main Grid: Input Card vs Active Captured Job Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Panel (Left 6 Cols) */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-sm">
            {/* Mode Switcher */}
            <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setMode('url')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center space-x-2 transition-colors ${
                  mode === 'url'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Link className="w-3.5 h-3.5" />
                <span>Job Posting URL Link</span>
              </button>

              <button
                onClick={() => setMode('text')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center space-x-2 transition-colors ${
                  mode === 'text'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Raw Job Text Description</span>
              </button>
            </div>

            {/* URL Input Form */}
            {mode === 'url' ? (
              <div className="space-y-3">
                <label className="text-xs font-medium text-slate-300 block">
                  Target Job Link (LinkedIn / Indeed / Greenhouse / Custom)
                </label>
                <div className="relative">
                  <input
                    type="url"
                    value={jobUrl}
                    onChange={(e) => setJobUrl(e.target.value)}
                    placeholder="https://linkedin.com/jobs/view/123456789..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                  <Link className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="text-xs font-medium text-slate-300 block">
                  Paste Full Job Requirements & Role Text
                </label>
                <textarea
                  rows={6}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Paste job posting title, company, requirements, responsibilities, and qualifications text here..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-indigo-500"
                />
              </div>
            )}

            {error && (
              <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              onClick={handleExtract}
              disabled={isLoading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs shadow-md flex items-center justify-center space-x-2 transition-all active:scale-98 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>AI Extracting Job Requirements...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Scan & Extract Requirements</span>
                </>
              )}
            </button>
          </div>

          {/* Quick Preset Scenarios */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
            <h3 className="text-xs uppercase font-bold text-slate-400 tracking-wider">
              Quick Test Presets (Select a Scenario):
            </h3>
            <div className="space-y-2">
              {sampleJobPostings.map((job, idx) => (
                <div
                  key={job.id}
                  onClick={() => handleSelectPreset(job)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    capturedJob?.id === job.id
                      ? 'bg-indigo-950/70 border-indigo-500 text-white shadow-sm'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-slate-100 flex items-center gap-2">
                      <span>{job.title}</span>
                      <span className="text-[10px] font-semibold text-indigo-400 bg-indigo-950 border border-indigo-900 px-2 py-0.5 rounded-full">
                        {job.company}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      {job.experienceLevel} • {job.requiredSkills.slice(0, 3).join(', ')}...
                    </div>
                  </div>
                  <div className="text-right">
                    {idx === 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Qualified Fit
                      </span>
                    )}
                    {idx === 1 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        Not Qualified
                      </span>
                    )}
                    {idx === 2 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                        Staff Role
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Captured Job Preview Card (Right 6 Cols) */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
                <div className="flex items-center space-x-2">
                  <span className="text-xs uppercase font-bold text-indigo-400 tracking-wider">
                    Captured Target Job
                  </span>
                </div>
                {capturedJob && (
                  <span className="text-xs text-emerald-400 font-semibold bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-800 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Ready for Match Check
                  </span>
                )}
              </div>

              {capturedJob ? (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-100">{capturedJob.title}</h2>
                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-400">
                      <span className="flex items-center gap-1 text-indigo-300 font-semibold">
                        <Building className="w-3.5 h-3.5" /> {capturedJob.company}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> {capturedJob.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5" /> {capturedJob.jobType}
                      </span>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed">
                    <div className="font-semibold text-slate-400 text-[11px] uppercase tracking-wider mb-1">
                      Role Overview:
                    </div>
                    {capturedJob.summary}
                  </div>

                  {/* Required Skills */}
                  <div>
                    <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Required Skills & Competencies ({capturedJob.requiredSkills.length})
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {capturedJob.requiredSkills.map((sk, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 bg-slate-950 text-slate-200 rounded-lg text-xs border border-slate-800"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Mandatory Qualifications */}
                  <div>
                    <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Mandatory Qualifications ({capturedJob.qualifications.length})
                    </h4>
                    <ul className="text-xs text-slate-300 space-y-1 list-disc pl-4 bg-slate-950 p-3 rounded-xl border border-slate-800">
                      {capturedJob.qualifications.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="py-16 text-center space-y-3">
                  <Search className="w-12 h-12 text-slate-700 mx-auto" />
                  <p className="text-sm text-slate-400 font-medium">No job captured yet.</p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Paste a link on the left or click one of the quick test presets to capture a target job.
                  </p>
                </div>
              )}
            </div>

            {capturedJob && (
              <div className="pt-6 border-t border-slate-800">
                <button
                  onClick={onNextToAnalysis}
                  className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold rounded-xl shadow-lg text-sm flex items-center justify-center space-x-2 transition-all active:scale-98"
                >
                  <Sparkles className="w-4 h-4 text-indigo-200" />
                  <span>Run Qualification Match Engine</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
