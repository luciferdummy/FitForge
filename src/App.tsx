import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { BaseResumeManager } from './components/BaseResumeManager';
import { JobScanner } from './components/JobScanner';
import { QualificationAnalyzer } from './components/QualificationAnalyzer';
import { TailoredResumeView } from './components/TailoredResumeView';
import { ApplicationHistory } from './components/ApplicationHistory';
import { ExtensionWidgetModal } from './components/ExtensionWidgetModal';
import { initialSampleResume } from './data/sampleResume';
import { sampleJobPostings } from './data/sampleJobs';
import {
  BaseResume,
  JobRequirements,
  MatchAnalysis,
  TailoredResume,
  SavedApplication,
} from './types';
import { downloadTextFile, generateFormattedResumeText } from './utils/exportResume';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('scanner');

  // Master State
  const [baseResume, setBaseResume] = useState<BaseResume>(() => {
    const saved = localStorage.getItem('jobmatch_base_resume');
    return saved ? JSON.parse(saved) : initialSampleResume;
  });

  const [capturedJob, setCapturedJob] = useState<JobRequirements | null>(
    sampleJobPostings[0]
  );
  const [matchAnalysis, setMatchAnalysis] = useState<MatchAnalysis | null>(null);
  const [tailoredResume, setTailoredResume] = useState<TailoredResume | null>(null);
  const [applications, setApplications] = useState<SavedApplication[]>(() => {
    const saved = localStorage.getItem('jobmatch_applications');
    return saved ? JSON.parse(saved) : [];
  });

  const [isExtensionModalOpen, setIsExtensionModalOpen] = useState<boolean>(false);

  // Persistence
  useEffect(() => {
    localStorage.setItem('jobmatch_base_resume', JSON.stringify(baseResume));
  }, [baseResume]);

  useEffect(() => {
    localStorage.setItem('jobmatch_applications', JSON.stringify(applications));
  }, [applications]);

  // Handle Base Resume Update
  const handleSaveBaseResume = (updated: BaseResume) => {
    setBaseResume(updated);
    // Clear stales
    setMatchAnalysis(null);
    setTailoredResume(null);
  };

  // Handle Job Capture
  const handleJobCaptured = (job: JobRequirements) => {
    setCapturedJob(job);
    setMatchAnalysis(null);
    setTailoredResume(null);
    setActiveTab('analyzer');
  };

  // Handle Match Evaluation Run
  const handleRunAnalysis = (analysis: MatchAnalysis) => {
    setMatchAnalysis(analysis);

    if (capturedJob) {
      // Save or update history
      const existingIdx = applications.findIndex((a) => a.job.id === capturedJob.id);
      const newEntry: SavedApplication = {
        id: capturedJob.id,
        job: capturedJob,
        analysis: analysis,
        status: analysis.qualified ? 'qualified' : 'rejected',
        createdAt: new Date().toLocaleDateString(),
      };

      if (existingIdx >= 0) {
        const updated = [...applications];
        updated[existingIdx] = newEntry;
        setApplications(updated);
      } else {
        setApplications([newEntry, ...applications]);
      }
    }
  };

  // Handle Auto Tailoring when Qualified
  const handleGenerateTailored = async () => {
    if (!baseResume || !capturedJob) return;

    try {
      const response = await fetch('/api/tailor-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          baseResume,
          jobRequirements: capturedJob,
          matchAnalysis,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to tailor resume');
      }

      const tailored: TailoredResume = {
        id: `tailored-${Date.now()}`,
        jobId: capturedJob.id,
        jobTitle: capturedJob.title,
        company: capturedJob.company,
        generatedAt: new Date().toLocaleDateString(),
        tailoredTitle: data.tailoredResume.tailoredTitle,
        tailoredSummary: data.tailoredResume.tailoredSummary,
        tailoredSkills: data.tailoredResume.tailoredSkills,
        tailoredExperience: data.tailoredResume.tailoredExperience,
        tailoredProjects: data.tailoredResume.tailoredProjects || [],
        tailoringNotes: data.tailoredResume.tailoringNotes || [],
        atsScore: data.tailoredResume.atsScore || 92,
      };

      setTailoredResume(tailored);
      setActiveTab('tailored');

      // Update application in history
      setApplications((prev) =>
        prev.map((app) =>
          app.job.id === capturedJob.id
            ? { ...app, tailoredResume: tailored, status: 'tailored' }
            : app
        )
      );

      // Auto-save to PC as text document
      const formattedText = generateFormattedResumeText(baseResume, tailored);
      const fileName = `${baseResume.fullName.replace(/\s+/g, '_')}_Tailored_${capturedJob.company.replace(/\s+/g, '_')}.txt`;
      downloadTextFile(fileName, formattedText);
    } catch (err: any) {
      console.error(err);
      alert('Error tailoring resume: ' + err.message);
    }
  };

  // Extension Shortcut trigger
  const handleAnalyzeAndTailorViaExtension = async (job: JobRequirements) => {
    setCapturedJob(job);
    setActiveTab('analyzer');

    // Run API analysis
    try {
      const response = await fetch('/api/analyze-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ baseResume, jobRequirements: job }),
      });

      const data = await response.json();
      if (data.success) {
        setMatchAnalysis(data.analysis);
        handleRunAnalysis(data.analysis);

        if (data.analysis.qualified) {
          // Auto trigger tailoring
          const tailorRes = await fetch('/api/tailor-resume', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              baseResume,
              jobRequirements: job,
              matchAnalysis: data.analysis,
            }),
          });
          const tailorData = await tailorRes.json();
          if (tailorData.success) {
            const tailored: TailoredResume = {
              id: `tailored-${Date.now()}`,
              jobId: job.id,
              jobTitle: job.title,
              company: job.company,
              generatedAt: new Date().toLocaleDateString(),
              tailoredTitle: tailorData.tailoredResume.tailoredTitle,
              tailoredSummary: tailorData.tailoredResume.tailoredSummary,
              tailoredSkills: tailorData.tailoredResume.tailoredSkills,
              tailoredExperience: tailorData.tailoredResume.tailoredExperience,
              tailoredProjects: tailorData.tailoredResume.tailoredProjects || [],
              tailoringNotes: tailorData.tailoredResume.tailoringNotes || [],
              atsScore: tailorData.tailoredResume.atsScore || 92,
            };
            setTailoredResume(tailored);
            setActiveTab('tailored');

            // Auto Download file to PC
            const formattedText = generateFormattedResumeText(baseResume, tailored);
            const fileName = `${baseResume.fullName.replace(/\s+/g, '_')}_Tailored_${job.company.replace(/\s+/g, '_')}.txt`;
            downloadTextFile(fileName, formattedText);
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelectApplicationFromHistory = (app: SavedApplication) => {
    setCapturedJob(app.job);
    setMatchAnalysis(app.analysis);
    if (app.tailoredResume) {
      setTailoredResume(app.tailoredResume);
      setActiveTab('tailored');
    } else {
      setActiveTab('analyzer');
    }
  };

  const handleDeleteApplicationFromHistory = (id: string) => {
    setApplications((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        hasBaseResume={Boolean(baseResume.fullName)}
        hasCapturedJob={Boolean(capturedJob)}
        hasAnalysis={Boolean(matchAnalysis)}
        hasTailored={Boolean(tailoredResume)}
        isQualified={matchAnalysis?.qualified ?? null}
        onOpenExtensionModal={() => setIsExtensionModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'resume' && (
          <BaseResumeManager
            resume={baseResume}
            onSaveResume={handleSaveBaseResume}
            onNextStep={() => setActiveTab('scanner')}
          />
        )}

        {activeTab === 'scanner' && (
          <JobScanner
            capturedJob={capturedJob}
            onJobCaptured={handleJobCaptured}
            onNextToAnalysis={() => setActiveTab('analyzer')}
            onOpenExtensionModal={() => setIsExtensionModalOpen(true)}
          />
        )}

        {activeTab === 'analyzer' && capturedJob && (
          <QualificationAnalyzer
            baseResume={baseResume}
            jobRequirements={capturedJob}
            analysis={matchAnalysis}
            onRunAnalysis={handleRunAnalysis}
            onGenerateTailored={handleGenerateTailored}
            onEditResume={() => setActiveTab('resume')}
            onSelectDifferentJob={() => setActiveTab('scanner')}
          />
        )}

        {activeTab === 'tailored' && capturedJob && tailoredResume && (
          <TailoredResumeView
            baseResume={baseResume}
            jobRequirements={capturedJob}
            tailoredResume={tailoredResume}
            onBackToAnalyzer={() => setActiveTab('analyzer')}
            onEditBaseResume={() => setActiveTab('resume')}
          />
        )}

        {activeTab === 'history' && (
          <ApplicationHistory
            applications={applications}
            baseResume={baseResume}
            onSelectApplication={handleSelectApplicationFromHistory}
            onDeleteApplication={handleDeleteApplicationFromHistory}
          />
        )}
      </main>

      {/* Extension Simulator Modal */}
      <ExtensionWidgetModal
        isOpen={isExtensionModalOpen}
        onClose={() => setIsExtensionModalOpen(false)}
        onCaptureJob={(job) => {
          handleJobCaptured(job);
          setIsExtensionModalOpen(false);
        }}
        onAnalyzeAndTailor={(job) => handleAnalyzeAndTailorViaExtension(job)}
      />
    </div>
  );
}
