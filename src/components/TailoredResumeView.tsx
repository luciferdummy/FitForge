import React, { useState } from 'react';
import {
  Sparkles,
  Download,
  Printer,
  CheckCircle2,
  FileText,
  Briefcase,
  Code2,
  ArrowLeft,
  Share2,
  Copy,
  Info,
  Check,
  FileCode,
} from 'lucide-react';
import { BaseResume, JobRequirements, TailoredResume } from '../types';
import { downloadTextFile, downloadDocxFile, generateFormattedResumeText, printResumeDocument } from '../utils/exportResume';

interface TailoredResumeViewProps {
  baseResume: BaseResume;
  jobRequirements: JobRequirements;
  tailoredResume: TailoredResume;
  onBackToAnalyzer: () => void;
  onEditBaseResume: () => void;
}

export const TailoredResumeView: React.FC<TailoredResumeViewProps> = ({
  baseResume,
  jobRequirements,
  tailoredResume,
  onBackToAnalyzer,
  onEditBaseResume,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [downloadedTxt, setDownloadedTxt] = useState<boolean>(false);
  const [downloadingDocx, setDownloadingDocx] = useState<boolean>(false);

  const handleDownloadTxt = () => {
    const formattedText = generateFormattedResumeText(baseResume, tailoredResume);
    const fileName = `${baseResume.fullName.replace(/\s+/g, '_')}_Tailored_${jobRequirements.company.replace(/\s+/g, '_')}.txt`;
    downloadTextFile(fileName, formattedText);
    setDownloadedTxt(true);
    setTimeout(() => setDownloadedTxt(false), 3000);
  };

  const handleDownloadDocx = async () => {
    setDownloadingDocx(true);
    await downloadDocxFile(baseResume, tailoredResume);
    setDownloadingDocx(false);
  };

  const handlePrint = () => {
    printResumeDocument(baseResume, tailoredResume);
  };

  const handleCopyText = () => {
    const formattedText = generateFormattedResumeText(baseResume, tailoredResume);
    navigator.clipboard.writeText(formattedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-900 border border-indigo-500/40 rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-4 h-4 text-indigo-300" />
            <span>Step 4: Tailored Resume Ready</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
            Tailored Resume for {jobRequirements.company}
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Title: <strong className="text-slate-200">{tailoredResume.tailoredTitle}</strong> • Post-Tailoring ATS Score:{' '}
            <span className="text-emerald-400 font-bold">{tailoredResume.atsScore}% Match</span>
          </p>
        </div>

        {/* Action Download Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleDownloadDocx}
            disabled={downloadingDocx}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg flex items-center space-x-2 transition-transform active:scale-95 disabled:opacity-50"
          >
            <FileText className="w-4 h-4 text-white" />
            <span>{downloadingDocx ? 'Generating Word Doc...' : 'Export Word (.docx)'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center space-x-2 transition-all"
          >
            <Printer className="w-4 h-4 text-indigo-400" />
            <span>Download / Print PDF</span>
          </button>

          <button
            onClick={handleDownloadTxt}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center space-x-1.5 transition-all"
          >
            <Download className="w-4 h-4 text-slate-400" />
            <span>{downloadedTxt ? 'Saved .txt' : '.txt'}</span>
          </button>

          <button
            onClick={handleCopyText}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center space-x-1.5 transition-all"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
            <span>{copied ? 'Copied' : 'Copy Text'}</span>
          </button>
        </div>
      </div>

      {/* Tailoring Modifications Log */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3 shadow-sm">
        <h3 className="text-xs uppercase font-bold text-indigo-400 tracking-wider flex items-center gap-2">
          <Info className="w-4 h-4 text-indigo-400" /> Key Modifications & ATS Enhancements Applied:
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
          {tailoredResume.tailoringNotes.map((note, idx) => (
            <div key={idx} className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
              <span>{note}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Full Formatted Document Canvas Preview */}
      <div className="bg-white text-slate-900 rounded-2xl p-8 sm:p-12 shadow-2xl border border-slate-200 space-y-8 font-sans max-w-4xl mx-auto">
        {/* Document Header */}
        <div className="border-b-2 border-slate-200 pb-6 text-center sm:text-left flex flex-col sm:flex-row justify-between items-start gap-4">
          <div>
            <h1 className="text-2xl font-black uppercase text-slate-900 tracking-tight">
              {baseResume.fullName}
            </h1>
            <p className="text-sm font-bold text-indigo-600 mt-1">{tailoredResume.tailoredTitle}</p>
          </div>
          <div className="text-xs text-slate-600 space-y-0.5 sm:text-right">
            <div>{baseResume.email} • {baseResume.phone}</div>
            <div>{baseResume.location}</div>
            {baseResume.linkedin && <div>{baseResume.linkedin}</div>}
          </div>
        </div>

        {/* Tailored Summary */}
        <div className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
            Professional Summary
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
            {tailoredResume.tailoredSummary}
          </p>
        </div>

        {/* Tailored Skills */}
        <div className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
            Technical Skills & Core Competencies
          </h2>
          <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-xs font-medium text-slate-800 flex flex-wrap gap-x-2 gap-y-1">
            {tailoredResume.tailoredSkills.map((skill, idx) => (
              <span key={idx} className="after:content-['•'] after:ml-2 after:text-slate-400 last:after:content-none">
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Work Experience */}
        <div className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
            Work Experience
          </h2>

          <div className="space-y-6">
            {tailoredResume.tailoredExperience.map((exp, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-sm font-bold text-slate-900">{exp.role}</h3>
                  <span className="text-xs font-semibold text-slate-500">{exp.period}</span>
                </div>
                <div className="text-xs font-semibold text-indigo-700">
                  {exp.company} {exp.location ? `• ${exp.location}` : ''}
                </div>
                <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1.5 leading-relaxed">
                  {exp.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Education & Certifications */}
        {baseResume.education && baseResume.education.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
              Education
            </h2>
            <div className="space-y-1">
              {baseResume.education.map((edu, idx) => (
                <div key={idx} className="text-xs text-slate-800 font-medium">
                  <strong>{edu.degree} in {edu.field}</strong> — {edu.school} ({edu.year})
                </div>
              ))}
            </div>
          </div>
        )}

        {baseResume.certifications && baseResume.certifications.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
              Certifications
            </h2>
            <ul className="list-disc pl-5 text-xs text-slate-800 space-y-1 font-medium">
              {baseResume.certifications.map((cert, idx) => (
                <li key={idx}>{cert}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
