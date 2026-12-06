import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  FileCheck2,
  ListChecks,
  HelpCircle,
  Loader2,
  RefreshCw,
  Edit,
  Download,
} from 'lucide-react';
import { BaseResume, JobRequirements, MatchAnalysis } from '../types';

interface QualificationAnalyzerProps {
  baseResume: BaseResume;
  jobRequirements: JobRequirements;
  analysis: MatchAnalysis | null;
  onRunAnalysis: (analysis: MatchAnalysis) => void;
  onGenerateTailored: () => void;
  onEditResume: () => void;
  onSelectDifferentJob: () => void;
}

export const QualificationAnalyzer: React.FC<QualificationAnalyzerProps> = ({
  baseResume,
  jobRequirements,
  analysis,
  onRunAnalysis,
  onGenerateTailored,
  onEditResume,
  onSelectDifferentJob,
}) => {
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const runAnalysisFetch = async () => {
    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ baseResume, jobRequirements }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to analyze job match');
      }

      onRunAnalysis(data.analysis);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error running match check');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Run automatically if no analysis exists for current job
  useEffect(() => {
    if (!analysis && !isAnalyzing) {
      runAnalysisFetch();
    }
  }, [jobRequirements.id]);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">
            <ListChecks className="w-4 h-4" />
            <span>Step 3: AI Qualification & Quality Gate</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
            Job Requirement vs Resume Evaluation
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Target: <strong className="text-slate-200">{jobRequirements.title}</strong> at{' '}
            <strong className="text-indigo-300">{jobRequirements.company}</strong>
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={runAnalysisFetch}
            disabled={isAnalyzing}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center space-x-2 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-400 ${isAnalyzing ? 'animate-spin' : ''}`} />
            <span>Re-Analyze Match</span>
          </button>
        </div>
      </div>

      {isAnalyzing && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-500 mx-auto" />
          <h3 className="text-lg font-bold text-slate-100">Analyzing Qualification Gate...</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Comparing candidate skills, experience level, and mandatory degree/stack requirements against {jobRequirements.company}&apos;s job posting.
          </p>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-xl flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={runAnalysisFetch}
            className="px-3 py-1 bg-rose-900 hover:bg-rose-800 text-white rounded text-xs font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {analysis && !isAnalyzing && (
        <div className="space-y-8">
          {/* VERDICT BANNER (QUALIFIED VS NOT QUALIFIED) */}
          {analysis.qualified ? (
            <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 border border-emerald-500/40 rounded-2xl p-6 sm:p-8 shadow-lg relative overflow-hidden">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/30 flex-shrink-0">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        QUALIFIED MATCH
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        Match Score: {analysis.score}%
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-white mt-1">
                      Candidate Passes Job Qualification Gate
                    </h2>
                    <p className="text-xs text-emerald-200/90 mt-1 max-w-2xl leading-relaxed">
                      {analysis.verdictReason}
                    </p>
                  </div>
                </div>

                <button
                  onClick={onGenerateTailored}
                  className="px-6 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs sm:text-sm rounded-xl shadow-xl flex items-center space-x-2 transition-transform active:scale-95 flex-shrink-0"
                >
                  <Sparkles className="w-4 h-4 text-slate-950" />
                  <span>Tailor & Auto-Save Resume</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-slate-900 border border-rose-500/40 rounded-2xl p-6 sm:p-8 shadow-lg relative overflow-hidden">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-rose-500/20 text-rose-400 rounded-2xl border border-rose-500/30 flex-shrink-0">
                    <ShieldAlert className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide bg-rose-500/20 text-rose-300 border border-rose-500/40">
                        NOT A QUALIFIED FIT
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        Match Score: {analysis.score}%
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-white mt-1">
                      Triggered as NOT Qualified for Job Requirements
                    </h2>
                    <p className="text-xs text-rose-200/90 mt-1 max-w-2xl leading-relaxed">
                      {analysis.verdictReason}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-2 flex-shrink-0">
                  <button
                    onClick={onEditResume}
                    className="w-full sm:w-auto px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center justify-center space-x-1.5"
                  >
                    <Edit className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Update Base Resume</span>
                  </button>
                  <button
                    onClick={onSelectDifferentJob}
                    className="w-full sm:w-auto px-4 py-2.5 bg-rose-950/80 hover:bg-rose-900 text-rose-200 text-xs font-semibold rounded-xl border border-rose-800/60 flex items-center justify-center space-x-1.5"
                  >
                    <span>Select Another Job</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Hard Requirements Matrix */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-indigo-400" /> Hard Requirements Check Matrix
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Mandatory Requirement</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Evaluation Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {analysis.hardRequirementsCheck.map((hr, idx) => (
                    <tr key={idx} className="hover:bg-slate-950/40">
                      <td className="px-4 py-3 font-medium text-slate-200">{hr.requirement}</td>
                      <td className="px-4 py-3">
                        {hr.passed ? (
                          <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded-full font-bold flex items-center gap-1 w-max">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Passed
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-rose-950 text-rose-300 border border-rose-800 rounded-full font-bold flex items-center gap-1 w-max">
                            <XCircle className="w-3 h-3 text-rose-400" /> Failed
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-400">{hr.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Qualification Gaps & Skills Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Qualification Gaps */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" /> Qualification Gap Analysis
              </h3>
              <div className="space-y-3">
                {analysis.qualificationGaps.map((gap, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">{gap.area}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          gap.impact === 'High'
                            ? 'bg-rose-950 text-rose-300 border border-rose-800'
                            : gap.impact === 'Medium'
                            ? 'bg-amber-950 text-amber-300 border border-amber-800'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {gap.impact} Impact Gap
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Recommendation: {gap.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Matched vs Missing Skills */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Matched Skills ({analysis.matchingSkills.length})
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.matchingSkills.map((sk, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 bg-emerald-950/70 text-emerald-200 rounded-lg text-xs border border-emerald-800/60"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 mb-2 flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5" /> Missing / Unmatched Skills ({analysis.missingSkills.length})
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.missingSkills.map((sk, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 bg-rose-950/70 text-rose-200 rounded-lg text-xs border border-rose-800/60"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
