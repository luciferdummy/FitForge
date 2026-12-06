import { JobRequirements } from '../types';

export const sampleJobPostings: JobRequirements[] = [
  {
    id: 'job-1',
    title: 'Senior Frontend Architect',
    company: 'Nexus Tech Systems',
    location: 'San Francisco, CA (Hybrid)',
    jobType: 'Full-time',
    experienceLevel: 'Senior (5+ yrs)',
    url: 'https://linkedin.com/jobs/view/nexus-senior-frontend-architect',
    summary:
      'We are looking for a Senior Frontend Architect to lead the modernization of our core SaaS web platform. You will build high-performance React application architectures, define frontend standards, and mentor senior developers.',
    requiredSkills: [
      'TypeScript',
      'React',
      'State Management (Redux/Zustand)',
      'Tailwind CSS',
      'Web Performance & Rendering Optimization',
      'REST / GraphQL APIs',
      'CI/CD & Testing (Jest/Cypress)',
    ],
    preferredSkills: [
      'Node.js / Express',
      'Docker',
      'Design System Systems Architecture',
      'AWS Deployment',
    ],
    keyResponsibilities: [
      'Lead design and architectural decisions for high-scale enterprise React apps.',
      'Improve bundle sizes, core web vitals, and rendering performance.',
      'Establish automated frontend test coverage and release workflows.',
      'Collaborate closely with product managers, UX lead, and backend engineering teams.',
    ],
    qualifications: [
      '5+ years of software engineering experience with deep focus on modern JavaScript/TypeScript and React.',
      'Demonstrated experience architecting large scale client-side web applications.',
      'Strong grasp of state management, browser performance profiling, and component design patterns.',
      'Bachelor degree in CS or equivalent practical experience.',
    ],
  },
  {
    id: 'job-2',
    title: 'Principal AI & Quantum Research Scientist',
    company: 'QuantumSynthetix Labs',
    location: 'Boston, MA (On-site)',
    jobType: 'Full-time',
    experienceLevel: 'Staff / Principal (8+ yrs)',
    url: 'https://indeed.com/viewjob?jk=quantumsynthetix-principal-ai-researcher',
    summary:
      'QuantumSynthetix is hiring a Principal AI Research Scientist to develop novel quantum tensor network algorithms and LLM pre-training pipelines. PhD in Theoretical Physics or Mathematics required.',
    requiredSkills: [
      'PhD in Quantum Physics, Applied Math, or Machine Learning',
      'PyTorch / JAX',
      'C++20 & CUDA Kernels',
      'Quantum Computing Frameworks (Qiskit/Cirq)',
      'Tensor Networks & Distributed GPU Clusters',
      'Peer-Reviewed Conference Publications (NeurIPS/ICML/PRL)',
    ],
    preferredSkills: [
      '10+ years academic or industrial quantum research',
      'FPGA Hardware Acceleration',
    ],
    keyResponsibilities: [
      'Invent novel quantum-assisted deep learning algorithms.',
      'Author high-impact peer-reviewed research papers and patents.',
      'Build custom CUDA C++ kernels for multi-node GPU cluster training.',
    ],
    qualifications: [
      'Mandatory Doctorate (PhD) in Theoretical Physics, Mathematics, or Quantum Information Science.',
      'Minimum 8 years of post-PhD research in quantum hardware or tensor operations.',
      'Must have 5+ first-author publications in NeurIPS, ICML, or Physical Review Letters.',
    ],
  },
  {
    id: 'job-3',
    title: 'Staff Full Stack Engineer',
    company: 'Stripe Payments',
    location: 'Remote (US/Canada)',
    jobType: 'Full-time',
    experienceLevel: 'Staff (6+ yrs)',
    url: 'https://greenhouse.io/stripe/jobs/staff-fullstack-engineer',
    summary:
      'Join Stripe to build infrastructure and web tools for international payment processing. We need a Staff Full Stack Engineer with strong TypeScript, Node.js, and relational database expertise.',
    requiredSkills: [
      'TypeScript',
      'Node.js',
      'React',
      'PostgreSQL',
      'Distributed API Systems',
      'Security & Authentication',
      'System Architecture',
    ],
    preferredSkills: [
      'AWS / GCP Cloud',
      'Payment gateways domain experience',
      'GraphQL',
    ],
    keyResponsibilities: [
      'Design fault-tolerant backend services handling billions in transaction volume.',
      'Build intuitive React checkout dashboards for merchants worldwide.',
      'Drive tech stack decisions, code quality, and engineering reliability across the team.',
    ],
    qualifications: [
      '6+ years experience shipping robust full stack web applications.',
      'Deep expertise in TypeScript, Node.js, and SQL database design.',
      'Experience building secure, scalable microservices and APIs.',
    ],
  },
];
