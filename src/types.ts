export interface WorkExperience {
  id: string;
  company: string;
  role: string;
  location: string;
  period: string;
  bullets: string[];
  keywordsAdded?: string[];
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  field: string;
  year: string;
  location?: string;
}

export interface Project {
  id: string;
  name: string;
  role?: string;
  description?: string;
  bullets: string[];
  technologies?: string[];
}

export interface BaseResume {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
  currentTitle: string;
  summary: string;
  skills: string[];
  experience: WorkExperience[];
  education: Education[];
  projects: Project[];
  certifications: string[];
}

export interface JobRequirements {
  id: string;
  title: string;
  company: string;
  location: string;
  jobType: string;
  experienceLevel: string;
  summary: string;
  requiredSkills: string[];
  preferredSkills: string[];
  keyResponsibilities: string[];
  qualifications: string[];
  url?: string;
  capturedAt?: string;
}

export interface HardRequirement {
  requirement: string;
  passed: boolean;
  notes: string;
}

export interface QualificationGap {
  area: string;
  impact: 'High' | 'Medium' | 'Low';
  recommendation: string;
}

export interface MatchAnalysis {
  score: number;
  qualified: boolean;
  verdictReason: string;
  matchingSkills: string[];
  missingSkills: string[];
  hardRequirementsCheck: HardRequirement[];
  qualificationGaps: QualificationGap[];
  matchHighlights?: string[];
  tailoringPlan?: string;
}

export interface TailoredResume {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  generatedAt: string;
  tailoredTitle: string;
  tailoredSummary: string;
  tailoredSkills: string[];
  tailoredExperience: WorkExperience[];
  tailoredProjects: Project[];
  tailoringNotes: string[];
  atsScore: number;
}

export interface SavedApplication {
  id: string;
  job: JobRequirements;
  analysis: MatchAnalysis;
  tailoredResume?: TailoredResume;
  status: 'captured' | 'analyzed' | 'qualified' | 'rejected' | 'tailored';
  createdAt: string;
}
