import React, { useState } from 'react';
import {
  FileText,
  Upload,
  Plus,
  Trash2,
  Save,
  CheckCircle,
  User,
  Briefcase,
  GraduationCap,
  Sparkles,
  Code2,
  PlusCircle,
  AlertCircle,
  Edit3,
} from 'lucide-react';
import { BaseResume, WorkExperience, Education, Project } from '../types';

interface BaseResumeManagerProps {
  resume: BaseResume;
  onSaveResume: (resume: BaseResume) => void;
  onNextStep: () => void;
}

export const BaseResumeManager: React.FC<BaseResumeManagerProps> = ({
  resume,
  onSaveResume,
  onNextStep,
}) => {
  const [formData, setFormData] = useState<BaseResume>(resume);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [newSkill, setNewSkill] = useState<string>('');
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  const handleTextChange = (field: keyof BaseResume, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setIsSaved(false);
  };

  const handleAddSkill = () => {
    if (!newSkill.trim()) return;
    if (!formData.skills.includes(newSkill.trim())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()],
      }));
      setNewSkill('');
      setIsSaved(false);
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
    setIsSaved(false);
  };

  // Work Experience Handlers
  const handleUpdateExperience = (index: number, updatedExp: WorkExperience) => {
    const newExp = [...formData.experience];
    newExp[index] = updatedExp;
    setFormData((prev) => ({ ...prev, experience: newExp }));
    setIsSaved(false);
  };

  const handleAddExperience = () => {
    const newExp: WorkExperience = {
      id: `exp-${Date.now()}`,
      company: 'New Tech Corp',
      role: 'Software Engineer',
      location: 'Remote',
      period: '2023 - Present',
      bullets: ['Developed scalable web services and client components.'],
    };
    setFormData((prev) => ({
      ...prev,
      experience: [newExp, ...prev.experience],
    }));
    setIsSaved(false);
  };

  const handleRemoveExperience = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index),
    }));
    setIsSaved(false);
  };

  const handleAddExpBullet = (expIndex: number) => {
    const newExp = [...formData.experience];
    newExp[expIndex].bullets.push('New key responsibility or quantifiable achievement.');
    setFormData((prev) => ({ ...prev, experience: newExp }));
    setIsSaved(false);
  };

  const handleUpdateExpBullet = (expIndex: number, bulletIndex: number, text: string) => {
    const newExp = [...formData.experience];
    newExp[expIndex].bullets[bulletIndex] = text;
    setFormData((prev) => ({ ...prev, experience: newExp }));
    setIsSaved(false);
  };

  const handleRemoveExpBullet = (expIndex: number, bulletIndex: number) => {
    const newExp = [...formData.experience];
    newExp[expIndex].bullets = newExp[expIndex].bullets.filter((_, i) => i !== bulletIndex);
    setFormData((prev) => ({ ...prev, experience: newExp }));
    setIsSaved(false);
  };

  const [isParsingFile, setIsParsingFile] = useState<boolean>(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadStatus(`Parsing document content from ${file.name}...`);
    setIsParsingFile(true);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);

      reader.onload = async () => {
        const resultStr = reader.result as string;
        // DataURL looks like "data:application/pdf;base64,..."
        const base64Data = resultStr.split(',')[1];

        const response = await fetch('/api/parse-resume-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            base64Data,
            fileName: file.name,
          }),
        });

        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Failed to parse resume document');
        }

        const parsed = data.parsedResume;
        setFormData((prev) => ({
          ...prev,
          fullName: parsed.fullName || prev.fullName,
          currentTitle: parsed.currentTitle || prev.currentTitle,
          email: parsed.email || prev.email,
          phone: parsed.phone || prev.phone,
          location: parsed.location || prev.location,
          linkedin: parsed.linkedin || prev.linkedin,
          github: parsed.github || prev.github,
          summary: parsed.summary || prev.summary,
          skills: Array.isArray(parsed.skills) && parsed.skills.length > 0 ? parsed.skills : prev.skills,
          experience: Array.isArray(parsed.experience) && parsed.experience.length > 0 ? parsed.experience : prev.experience,
          education: Array.isArray(parsed.education) && parsed.education.length > 0 ? parsed.education : prev.education,
          certifications: Array.isArray(parsed.certifications) && parsed.certifications.length > 0 ? parsed.certifications : prev.certifications,
        }));

        setUploadStatus(`Successfully extracted & auto-filled resume from ${file.name}!`);
        setIsParsingFile(false);
        setTimeout(() => setUploadStatus(null), 5000);
      };
    } catch (err: any) {
      console.error(err);
      setUploadStatus(`Error reading file: ${err.message}`);
      setIsParsingFile(false);
    }
  };

  const handleSave = () => {
    onSaveResume(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">
            <FileText className="w-4 h-4" />
            <span>Master Candidate Profile</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
            Base Resume Setup
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Upload your base resume or edit your master qualifications profile below. This serves as the source of truth for AI match scanning and auto-tailoring.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 cursor-pointer flex items-center space-x-2 transition-all">
            <Upload className="w-4 h-4 text-indigo-400" />
            <span>Upload File (.txt, .pdf, .doc)</span>
            <input
              type="file"
              accept=".txt,.pdf,.doc,.docx"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md flex items-center space-x-2 transition-all active:scale-95"
          >
            {isSaved ? <CheckCircle className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
            <span>{isSaved ? 'Saved Base Resume' : 'Save Changes'}</span>
          </button>

          <button
            onClick={() => {
              handleSave();
              onNextStep();
            }}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-400 border border-indigo-500/40 text-xs font-bold flex items-center space-x-2"
          >
            <span>Proceed to Capture Job</span>
          </button>
        </div>
      </div>

      {uploadStatus && (
        <div className="p-4 bg-indigo-950/60 border border-indigo-800 text-indigo-200 text-xs rounded-xl flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 text-indigo-400" />
          <span>{uploadStatus}</span>
        </div>
      )}

      {/* Main Grid: Personal Info & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contact Info (Left Column) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
            <User className="w-4 h-4 text-indigo-400" /> Contact Details
          </h3>

          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1">Full Name</label>
            <input
              type="text"
              value={formData.fullName}
              onChange={(e) => handleTextChange('fullName', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1">Current Target Title</label>
            <input
              type="text"
              value={formData.currentTitle}
              onChange={(e) => handleTextChange('currentTitle', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleTextChange('email', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1">Phone</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => handleTextChange('phone', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1">Location</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => handleTextChange('location', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1">LinkedIn Profile</label>
            <input
              type="text"
              value={formData.linkedin}
              onChange={(e) => handleTextChange('linkedin', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1">GitHub / Portfolio</label>
            <input
              type="text"
              value={formData.github}
              onChange={(e) => handleTextChange('github', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Professional Summary & Skills (Right 2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
              <Sparkles className="w-4 h-4 text-indigo-400" /> Base Professional Summary
            </h3>
            <textarea
              rows={4}
              value={formData.summary}
              onChange={(e) => handleTextChange('summary', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-indigo-500"
              placeholder="Write a concise overview of your background, experience, and top skills..."
            />
          </div>

          {/* Technical Skills Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Code2 className="w-4 h-4 text-indigo-400" /> Technical Skills & Competencies ({formData.skills.length})
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                placeholder="Add skill (e.g. Python, Docker, React, PostgreSQL)..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
              <button
                onClick={handleAddSkill}
                className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {formData.skills.map((sk) => (
                <span
                  key={sk}
                  className="px-3 py-1 bg-slate-800 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 flex items-center space-x-1.5 group"
                >
                  <span>{sk}</span>
                  <button
                    onClick={() => handleRemoveSkill(sk)}
                    className="text-slate-400 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Work Experience Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-indigo-400" /> Work History & Achievements
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Bullet points will be automatically adapted with action verbs and target keywords during tailoring.
            </p>
          </div>
          <button
            onClick={handleAddExperience}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-semibold flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Position</span>
          </button>
        </div>

        <div className="space-y-6">
          {formData.experience.map((exp, expIdx) => (
            <div
              key={exp.id}
              className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4 relative group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-semibold text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-900">
                  Role #{expIdx + 1}
                </span>
                <button
                  onClick={() => handleRemoveExperience(expIdx)}
                  className="text-slate-400 hover:text-rose-400 transition-colors p-1"
                  title="Delete Position"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="text-[11px] font-medium text-slate-400 block mb-1">Company</label>
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) =>
                      handleUpdateExperience(expIdx, { ...exp, company: e.target.value })
                    }
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-400 block mb-1">Role Title</label>
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) =>
                      handleUpdateExperience(expIdx, { ...exp, role: e.target.value })
                    }
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-400 block mb-1">Location</label>
                  <input
                    type="text"
                    value={exp.location}
                    onChange={(e) =>
                      handleUpdateExperience(expIdx, { ...exp, location: e.target.value })
                    }
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-400 block mb-1">Period</label>
                  <input
                    type="text"
                    value={exp.period}
                    onChange={(e) =>
                      handleUpdateExperience(expIdx, { ...exp, period: e.target.value })
                    }
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Bullet Points List */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300">Key Accomplishments & Responsibilities</label>
                  <button
                    onClick={() => handleAddExpBullet(expIdx)}
                    className="text-[11px] text-indigo-400 hover:text-indigo-300 font-medium flex items-center space-x-1"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Add Bullet Point</span>
                  </button>
                </div>

                {exp.bullets.map((b, bIdx) => (
                  <div key={bIdx} className="flex items-start space-x-2">
                    <span className="text-indigo-400 mt-2 font-bold">•</span>
                    <input
                      type="text"
                      value={b}
                      onChange={(e) => handleUpdateExpBullet(expIdx, bIdx, e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      onClick={() => handleRemoveExpBullet(expIdx, bIdx)}
                      className="text-slate-400 hover:text-rose-400 p-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
