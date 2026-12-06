import express from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import * as pdfParseModule from 'pdf-parse';
import mammoth from 'mammoth';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle } from 'docx';

const pdfParse: any = (pdfParseModule as any).default || pdfParseModule;

dotenv.config();

const currentDir = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(express.json({ limit: '25mb' }));

// Helper to initialize Gemini SDK safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is missing.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Endpoint to Parse uploaded PDF, DOCX, or TXT file into structured BaseResume JSON
app.post('/api/parse-resume-file', async (req, res) => {
  try {
    const { base64Data, fileName } = req.body;
    if (!base64Data) {
      return res.status(400).json({ error: 'Missing base64 file data.' });
    }

    const buffer = Buffer.from(base64Data, 'base64');
    const ext = path.extname(fileName || '').toLowerCase();
    let extractedText = '';

    if (ext === '.pdf') {
      const pdfData = await pdfParse(buffer);
      extractedText = pdfData.text;
    } else if (ext === '.docx' || ext === '.doc') {
      const docxResult = await mammoth.extractRawText({ buffer });
      extractedText = docxResult.value;
    } else {
      // Plain text fallback
      extractedText = buffer.toString('utf-8');
    }

    if (!extractedText.trim()) {
      return res.status(400).json({ error: 'Could not extract text from the uploaded file.' });
    }

    const ai = getGeminiClient();

    const prompt = `You are an expert AI Resume Document Parser.
Parse the following raw text extracted from a candidate's uploaded resume (${fileName || 'document'}) into structured JSON format:

--- RESUME RAW TEXT ---
${extractedText.slice(0, 15000)}
--- END RESUME RAW TEXT ---

Extract exact structured candidate details:
- Full Name
- Current Target Title / Role
- Email
- Phone
- Location
- LinkedIn Profile URL
- GitHub or Portfolio URL
- Summary (2-4 sentences overview)
- Skills (Array of technical and soft skills)
- Work Experience (Array of objects with company, role, location, period, and bullet points)
- Education (Array of objects with school, degree, field, year)
- Certifications (Array of string titles)

Ensure realistic structured JSON mapping. Clean up formatting and line breaks.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fullName: { type: Type.STRING },
            currentTitle: { type: Type.STRING },
            email: { type: Type.STRING },
            phone: { type: Type.STRING },
            location: { type: Type.STRING },
            linkedin: { type: Type.STRING },
            github: { type: Type.STRING },
            website: { type: Type.STRING },
            summary: { type: Type.STRING },
            skills: { type: Type.ARRAY, items: { type: Type.STRING } },
            experience: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  company: { type: Type.STRING },
                  role: { type: Type.STRING },
                  location: { type: Type.STRING },
                  period: { type: Type.STRING },
                  bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['company', 'role', 'bullets'],
              },
            },
            education: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  school: { type: Type.STRING },
                  degree: { type: Type.STRING },
                  field: { type: Type.STRING },
                  year: { type: Type.STRING },
                },
                required: ['school', 'degree'],
              },
            },
            projects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
              },
            },
            certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['fullName', 'skills', 'experience', 'summary'],
        },
      },
    });

    const parsedResume = JSON.parse(response.text || '{}');
    return res.json({ success: true, parsedResume, rawTextSample: extractedText.slice(0, 300) });
  } catch (error: any) {
    console.error('Error parsing uploaded resume file:', error);
    return res.status(500).json({ error: error.message || 'Failed to parse resume document' });
  }
});

// Endpoint to generate native Microsoft Word .docx file
app.post('/api/generate-docx', async (req, res) => {
  try {
    const { baseResume, tailoredResume } = req.body;
    if (!baseResume) {
      return res.status(400).json({ error: 'Missing baseResume data.' });
    }

    const title = tailoredResume ? tailoredResume.tailoredTitle : baseResume.currentTitle;
    const summary = tailoredResume ? tailoredResume.tailoredSummary : baseResume.summary;
    const skills = tailoredResume ? tailoredResume.tailoredSkills : baseResume.skills;
    const experience = tailoredResume ? tailoredResume.tailoredExperience : baseResume.experience;

    const children: Paragraph[] = [
      // Name
      new Paragraph({
        text: (baseResume.fullName || 'Candidate Name').toUpperCase(),
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.LEFT,
      }),
      // Title
      new Paragraph({
        children: [
          new TextRun({
            text: title || '',
            bold: true,
            color: '2563EB',
            size: 24,
          }),
        ],
      }),
      // Contact info line
      new Paragraph({
        children: [
          new TextRun({
            text: `${baseResume.email || ''} | ${baseResume.phone || ''} | ${baseResume.location || ''}`,
            size: 20,
            color: '475569',
          }),
        ],
      }),
      new Paragraph({ text: '' }), // Spacer

      // Summary
      new Paragraph({
        text: 'PROFESSIONAL SUMMARY',
        heading: HeadingLevel.HEADING_2,
      }),
      new Paragraph({
        children: [new TextRun({ text: summary, size: 22 })],
      }),
      new Paragraph({ text: '' }),

      // Skills
      new Paragraph({
        text: 'TECHNICAL SKILLS & CORE COMPETENCIES',
        heading: HeadingLevel.HEADING_2,
      }),
      new Paragraph({
        children: [new TextRun({ text: skills.join(' • '), size: 21, bold: true })],
      }),
      new Paragraph({ text: '' }),

      // Work Experience
      new Paragraph({
        text: 'WORK EXPERIENCE',
        heading: HeadingLevel.HEADING_2,
      }),
    ];

    // Add experience positions
    experience.forEach((exp: any) => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: exp.role || '', bold: true, size: 22 }),
            new TextRun({ text: ` — ${exp.company || ''} (${exp.period || ''})`, bold: true, color: '334155', size: 22 }),
          ],
        })
      );
      if (exp.location) {
        children.push(
          new Paragraph({
            children: [new TextRun({ text: `Location: ${exp.location}`, italics: true, size: 20, color: '64748B' })],
          })
        );
      }
      (exp.bullets || []).forEach((b: string) => {
        children.push(
          new Paragraph({
            text: `• ${b}`,
            bullet: { level: 0 },
          })
        );
      });
      children.push(new Paragraph({ text: '' }));
    });

    // Add Education
    if (baseResume.education && baseResume.education.length > 0) {
      children.push(
        new Paragraph({
          text: 'EDUCATION',
          heading: HeadingLevel.HEADING_2,
        })
      );
      baseResume.education.forEach((edu: any) => {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: `${edu.degree} in ${edu.field}`, bold: true, size: 21 }),
              new TextRun({ text: ` — ${edu.school} (${edu.year})`, size: 21 }),
            ],
          })
        );
      });
      children.push(new Paragraph({ text: '' }));
    }

    const doc = new Document({
      sections: [
        {
          properties: {},
          children,
        },
      ],
    });

    const docxBuffer = await Packer.toBuffer(doc);
    const filename = `${(baseResume.fullName || 'Resume').replace(/\s+/g, '_')}_Tailored.docx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(docxBuffer);
  } catch (error: any) {
    console.error('Error generating DOCX document:', error);
    return res.status(500).json({ error: error.message || 'Failed to generate DOCX document' });
  }
});

// 1. Extract job requirements from a URL or raw text snippet
app.post('/api/extract-job-url', async (req, res) => {
  try {
    const { url, rawText } = req.body;
    if (!url && !rawText) {
      return res.status(400).json({ error: 'Please provide a job URL or raw text.' });
    }

    const ai = getGeminiClient();

    const prompt = `You are an expert AI Job Scraper & Requirements Parser.
Extract key job requirements from the following ${url ? `job posting URL (${url})` : 'job description text'}:
${rawText ? `Job Details:\n${rawText}` : `Simulate or extract typical details for the position represented in this link: ${url}`}

Extract accurate structured details. If full text is limited, deduce realistic requirements based on standard industry postings for this job title/company.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            company: { type: Type.STRING },
            location: { type: Type.STRING },
            jobType: { type: Type.STRING },
            experienceLevel: { type: Type.STRING },
            summary: { type: Type.STRING },
            requiredSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            preferredSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            keyResponsibilities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            qualifications: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['title', 'company', 'requiredSkills', 'qualifications', 'summary'],
        },
      },
    });

    const parsedData = JSON.parse(response.text || '{}');
    return res.json({ success: true, job: parsedData });
  } catch (error: any) {
    console.error('Error in /api/extract-job-url:', error);
    return res.status(500).json({ error: error.message || 'Failed to extract job details' });
  }
});

// 2. Analyze Candidate Resume against Job Requirements (Quality Check & Match Score)
app.post('/api/analyze-job', async (req, res) => {
  try {
    const { baseResume, jobRequirements } = req.body;
    if (!baseResume || !jobRequirements) {
      return res.status(400).json({ error: 'Missing baseResume or jobRequirements' });
    }

    const ai = getGeminiClient();

    const prompt = `You are a strict, top-tier Executive Talent Recruiter and ATS Match Engine.
Compare the Candidate's Base Resume with the Target Job Requirements.

Candidate Resume:
${JSON.stringify(baseResume, null, 2)}

Target Job Requirements:
${JSON.stringify(jobRequirements, null, 2)}

Provide an unbiased evaluation:
1. Score (0-100): Weighted match percentage based on required skills, years of experience, core domains, and key responsibilities.
2. Qualified: Set to true ONLY IF score >= 65 and candidate passes core non-negotiable hard requirements. Set to false if missing fundamental qualifications (e.g. missing 5+ years required experience, missing mandatory degree/tech stack, incompatible background).
3. Verdict Reason: 2-3 sentences clearly stating why candidate IS or IS NOT qualified.
4. Matching Skills: List of matched technical & soft skills.
5. Missing Skills: List of missing critical or preferred skills.
6. Hard Requirements Check: List 3-5 mandatory requirements from job posting, check if passed (true/false) with brief notes.
7. Qualification Gaps: Highlight specific gap areas, their impact level (High/Medium/Low), and strategic recommendations.
8. Tailoring Plan: Concise plan of what elements in the resume need shaping if qualified.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            qualified: { type: Type.BOOLEAN },
            verdictReason: { type: Type.STRING },
            matchingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            hardRequirementsCheck: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  requirement: { type: Type.STRING },
                  passed: { type: Type.BOOLEAN },
                  notes: { type: Type.STRING },
                },
                required: ['requirement', 'passed', 'notes'],
              },
            },
            qualificationGaps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  area: { type: Type.STRING },
                  impact: { type: Type.STRING },
                  recommendation: { type: Type.STRING },
                },
                required: ['area', 'impact', 'recommendation'],
              },
            },
            matchHighlights: { type: Type.ARRAY, items: { type: Type.STRING } },
            tailoringPlan: { type: Type.STRING },
          },
          required: [
            'score',
            'qualified',
            'verdictReason',
            'matchingSkills',
            'missingSkills',
            'hardRequirementsCheck',
            'qualificationGaps',
          ],
        },
      },
    });

    const analysis = JSON.parse(response.text || '{}');
    return res.json({ success: true, analysis });
  } catch (error: any) {
    console.error('Error in /api/analyze-job:', error);
    return res.status(500).json({ error: error.message || 'Failed to analyze job qualification' });
  }
});

// 3. Tailor Resume specifically for Job Requirements (If Qualified)
app.post('/api/tailor-resume', async (req, res) => {
  try {
    const { baseResume, jobRequirements, matchAnalysis } = req.body;
    if (!baseResume || !jobRequirements) {
      return res.status(400).json({ error: 'Missing baseResume or jobRequirements' });
    }

    const ai = getGeminiClient();

    const prompt = `You are a Master Professional Resume Writer and ATS Optimization Specialist.
Shape and tailor the Candidate's Base Resume to perfectly target the following job.

Base Resume:
${JSON.stringify(baseResume, null, 2)}

Target Job:
${JSON.stringify(jobRequirements, null, 2)}

Match Analysis Context:
${JSON.stringify(matchAnalysis || {}, null, 2)}

Instructions for Tailoring:
1. Retain all factual user history (companies, job titles, dates, institutions). DO NOT fabricate fake degrees or company names.
2. Rewrite Professional Summary to align seamlessly with ${jobRequirements.company}'s expectations for ${jobRequirements.title}, highlighting core match points and key terminology.
3. Reorder and optimize the Skills list: put key job keywords first and frame skills cleanly for ATS parsers.
4. Rewrite Work Experience Bullet Points: rephrase descriptions to incorporate exact high-impact action verbs and job keywords, emphasize quantifiable results and achievements relevant to the target role.
5. Provide precise list of tailoring modifications made ("tailoringNotes") so candidate can review changes.
6. Provide estimated post-tailoring ATS Match Score (85-98%).`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tailoredTitle: { type: Type.STRING },
            tailoredSummary: { type: Type.STRING },
            tailoredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            tailoredExperience: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  company: { type: Type.STRING },
                  role: { type: Type.STRING },
                  location: { type: Type.STRING },
                  period: { type: Type.STRING },
                  bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                  keywordsAdded: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['company', 'role', 'period', 'bullets'],
              },
            },
            tailoredProjects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  role: { type: Type.STRING },
                  description: { type: Type.STRING },
                  bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                  technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['name', 'bullets'],
              },
            },
            tailoringNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
            atsScore: { type: Type.NUMBER },
          },
          required: [
            'tailoredTitle',
            'tailoredSummary',
            'tailoredSkills',
            'tailoredExperience',
            'tailoringNotes',
            'atsScore',
          ],
        },
      },
    });

    const tailoredData = JSON.parse(response.text || '{}');
    return res.json({ success: true, tailoredResume: tailoredData });
  } catch (error: any) {
    console.error('Error in /api/tailor-resume:', error);
    return res.status(500).json({ error: error.message || 'Failed to generate tailored resume' });
  }
});

// Production & Dev setup for serving frontend
const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    // Integrate Vite dev server middleware
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
