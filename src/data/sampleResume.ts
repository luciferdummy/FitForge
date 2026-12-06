import { BaseResume } from '../types';

export const initialSampleResume: BaseResume = {
  fullName: 'Alex Vance',
  email: 'alex.vance@example.com',
  phone: '+1 (555) 349-8201',
  location: 'San Francisco, CA',
  linkedin: 'linkedin.com/in/alexvance-tech',
  github: 'github.com/alexvance',
  website: 'alexvance.dev',
  currentTitle: 'Senior Full Stack Engineer & Systems Architect',
  summary:
    'Versatile Senior Software Engineer with 6+ years of experience engineering high-throughput web applications, cloud microservices, and reactive user interfaces. Skilled in TypeScript, React, Node.js, Python, PostgreSQL, and AWS/GCP cloud architectures. Proven track record scaling platforms to 2M+ active users and leading agile engineering squads.',
  skills: [
    'TypeScript',
    'JavaScript (ES6+)',
    'React',
    'Node.js',
    'Express',
    'Python',
    'PostgreSQL',
    'MongoDB',
    'GraphQL',
    'RESTful APIs',
    'Docker',
    'AWS (S3, Lambda, EC2)',
    'Tailwind CSS',
    'Redux / Zustand',
    'Jest & Cypress',
    'CI/CD Pipelines',
    'System Architecture',
  ],
  experience: [
    {
      id: 'exp-1',
      company: 'Apex Cloud Solutions',
      role: 'Senior Full Stack Engineer',
      location: 'San Francisco, CA',
      period: '2022 - Present',
      bullets: [
        'Architected and deployed a multi-tenant cloud analytics dashboard using React, TypeScript, and Node.js microservices, reducing payload rendering latency by 42%.',
        'Led a team of 5 engineers in migrating a legacy monolith into modular GraphQL & REST API microservices, improving deployment frequency by 3x.',
        'Engineered automated CI/CD deployment pipelines using GitHub Actions and Docker, cutting integration test cycles from 30 min to 8 min.',
        'Optimized PostgreSQL queries and database indexing strategies, handling peak traffic of 15k requests/min with sub-50ms response times.',
      ],
    },
    {
      id: 'exp-2',
      company: 'Veloce Digital Systems',
      role: 'Software Engineer',
      location: 'Austin, TX',
      period: '2019 - 2022',
      bullets: [
        'Developed interactive frontend UI modules with React, Tailwind CSS, and WebSockets for real-time telemetry streaming.',
        'Implemented end-to-end user authentication and OAuth2 SSO integrations supporting 500k+ enterprise users.',
        'Partnered with UX designers and product managers to deliver accessible (WCAG AA compliant) component libraries used across 4 core products.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-1',
      school: 'University of California, Berkeley',
      degree: 'Bachelor of Science',
      field: 'Computer Science',
      year: '2015 - 2019',
      location: 'Berkeley, CA',
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'FlowScale AI - Smart Workflow Automation',
      role: 'Lead Developer',
      description: 'An open-source AI workflow automation engine using Node.js and LLMs.',
      bullets: [
        'Built interactive canvas flow builder with React Flow and custom node executors.',
        'Integrated multi-provider AI routing for fallback resilience and cost optimization.',
      ],
      technologies: ['React', 'TypeScript', 'Node.js', 'Gemini API', 'Tailwind CSS'],
    },
  ],
  certifications: [
    'AWS Certified Solutions Architect – Associate',
    'Meta Certified Professional Frontend Developer',
  ],
};
