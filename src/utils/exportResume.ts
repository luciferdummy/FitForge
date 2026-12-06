import { BaseResume, TailoredResume } from '../types';

export function downloadTextFile(filename: string, content: string) {
  const element = document.createElement('a');
  const file = new Blob([content], { type: 'text/plain;charset=utf-8' });
  element.href = URL.createObjectURL(file);
  element.download = filename;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

export async function downloadDocxFile(
  base: BaseResume,
  tailored?: TailoredResume
) {
  try {
    const response = await fetch('/api/generate-docx', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ baseResume: base, tailoredResume: tailored }),
    });

    if (!response.ok) {
      throw new Error('Failed to generate DOCX document.');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const element = document.createElement('a');
    element.href = url;
    const compName = tailored ? tailored.company.replace(/\s+/g, '_') : 'Base';
    element.download = `${base.fullName.replace(/\s+/g, '_')}_Tailored_${compName}.docx`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    window.URL.revokeObjectURL(url);
  } catch (err: any) {
    console.error('Error downloading DOCX:', err);
    alert('Failed to download Word (.docx) document: ' + err.message);
  }
}

export function generateFormattedResumeText(
  base: BaseResume,
  tailored?: TailoredResume
): string {
  const title = tailored ? tailored.tailoredTitle : base.currentTitle;
  const summary = tailored ? tailored.tailoredSummary : base.summary;
  const skills = tailored ? tailored.tailoredSkills : base.skills;
  const experience = tailored ? tailored.tailoredExperience : base.experience;

  let text = `${base.fullName.toUpperCase()}\n`;
  text += `${title}\n`;
  text += `${base.email} | ${base.phone} | ${base.location}\n`;
  if (base.linkedin) text += `LinkedIn: ${base.linkedin} | `;
  if (base.github) text += `GitHub: ${base.github}`;
  text += `\n\n${'='.repeat(60)}\nPROFESSIONAL SUMMARY\n${'='.repeat(60)}\n`;
  text += `${summary}\n\n`;

  text += `${'='.repeat(60)}\nTECHNICAL SKILLS\n${'='.repeat(60)}\n`;
  text += `${skills.join(' • ')}\n\n`;

  text += `${'='.repeat(60)}\nWORK EXPERIENCE\n${'='.repeat(60)}\n`;
  experience.forEach((exp) => {
    text += `\n${exp.role.toUpperCase()} - ${exp.company} (${exp.period})\n`;
    if (exp.location) text += `Location: ${exp.location}\n`;
    exp.bullets.forEach((b) => {
      text += `  • ${b}\n`;
    });
  });

  if (base.education && base.education.length > 0) {
    text += `\n${'='.repeat(60)}\nEDUCATION\n${'='.repeat(60)}\n`;
    base.education.forEach((edu) => {
      text += `${edu.degree} in ${edu.field} - ${edu.school} (${edu.year})\n`;
    });
  }

  if (base.certifications && base.certifications.length > 0) {
    text += `\n${'='.repeat(60)}\nCERTIFICATIONS\n${'='.repeat(60)}\n`;
    base.certifications.forEach((cert) => {
      text += `  • ${cert}\n`;
    });
  }

  return text;
}

export function printResumeDocument(
  base: BaseResume,
  tailored?: TailoredResume
) {
  const text = generateFormattedResumeText(base, tailored);
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const title = tailored ? tailored.tailoredTitle : base.currentTitle;
  const summary = tailored ? tailored.tailoredSummary : base.summary;
  const skills = tailored ? tailored.tailoredSkills : base.skills;
  const experience = tailored ? tailored.tailoredExperience : base.experience;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${base.fullName} - Resume</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
          body {
            font-family: 'Inter', sans-serif;
            color: #0f172a;
            max-width: 800px;
            margin: 0 auto;
            padding: 40px 20px;
            line-height: 1.5;
            background: #fff;
          }
          h1 {
            font-size: 26px;
            margin: 0 0 4px 0;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #0f172a;
          }
          .subtitle {
            font-size: 15px;
            font-weight: 600;
            color: #2563eb;
            margin-bottom: 8px;
          }
          .contact-bar {
            font-size: 13px;
            color: #475569;
            margin-bottom: 24px;
            border-bottom: 2px solid #e2e8f0;
            padding-bottom: 12px;
          }
          .section-heading {
            font-size: 13px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #1e293b;
            border-bottom: 1.5px solid #cbd5e1;
            padding-bottom: 4px;
            margin-top: 24px;
            margin-bottom: 12px;
          }
          p {
            font-size: 13.5px;
            margin: 0 0 12px 0;
            color: #334155;
          }
          ul {
            margin: 0 0 16px 0;
            padding-left: 20px;
          }
          li {
            font-size: 13px;
            color: #334155;
            margin-bottom: 6px;
          }
          .skills-list {
            font-size: 13px;
            color: #334155;
            background: #f8fafc;
            padding: 12px;
            border-radius: 6px;
            border: 1px solid #e2e8f0;
          }
          .exp-header {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            margin-bottom: 4px;
          }
          .exp-role {
            font-weight: 700;
            font-size: 14px;
            color: #0f172a;
          }
          .exp-period {
            font-size: 12px;
            font-weight: 500;
            color: #64748b;
          }
          .exp-company {
            font-size: 13px;
            color: #475569;
            margin-bottom: 8px;
            font-weight: 500;
          }
          @media print {
            body { padding: 0; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <h1>${base.fullName}</h1>
        <div class="subtitle">${title}</div>
        <div class="contact-bar">
          ${base.email} &bull; ${base.phone} &bull; ${base.location}
          ${base.linkedin ? ` &bull; ${base.linkedin}` : ''}
          ${base.github ? ` &bull; ${base.github}` : ''}
        </div>

        <div class="section-heading">Professional Summary</div>
        <p>${summary}</p>

        <div class="section-heading">Technical Skills & Core Competencies</div>
        <div class="skills-list">${skills.join(' &bull; ')}</div>

        <div class="section-heading">Work Experience</div>
        ${experience
          .map(
            (exp) => `
          <div class="exp-item" style="margin-bottom: 16px;">
            <div class="exp-header">
              <span class="exp-role">${exp.role}</span>
              <span class="exp-period">${exp.period}</span>
            </div>
            <div class="exp-company">${exp.company} ${exp.location ? `| ${exp.location}` : ''}</div>
            <ul>
              ${exp.bullets.map((b) => `<li>${b}</li>`).join('')}
            </ul>
          </div>
        `
          )
          .join('')}

        ${
          base.education && base.education.length > 0
            ? `
          <div class="section-heading">Education</div>
          ${base.education
            .map(
              (edu) => `
            <div style="margin-bottom: 8px;">
              <strong>${edu.degree} in ${edu.field}</strong> &bull; ${edu.school} (${edu.year})
            </div>
          `
            )
            .join('')}
        `
            : ''
        }

        ${
          base.certifications && base.certifications.length > 0
            ? `
          <div class="section-heading">Certifications</div>
          <ul>
            ${base.certifications.map((cert) => `<li>${cert}</li>`).join('')}
          </ul>
        `
            : ''
        }
      </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
  setTimeout(() => {
    printWindow.print();
  }, 400);
}
