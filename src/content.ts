/* Everything you are likely to edit lives in this file. */
const gh = 'https://github.com/siddharthsonii/';

export const email = 'siddharth.soni588@gmail.com';
export const resume = import.meta.env.VITE_RESUME_URL ?? 'SiddharthSoni_Resume.pdf';

export const links = [
  ['LinkedIn', 'https://www.linkedin.com/in/siddharthsonii'],
  ['GitHub', gh],
  ['LeetCode', 'https://leetcode.com/u/siddharthsonii/'],
  ['X', 'https://twitter.com/siddharthsonii'],
  ['Instagram', 'https://www.instagram.com/siddharthsonii_'],
] as const;

export type DemoName = 'identity' | 'recipes' | 'codegen' | 'persona' | 'storage' | 'chat' | 'news';
export type Project = { title: string; text: string; stack: string; demo: DemoName; code?: string; live?: string };

export const projects: Project[] = [
  { title: 'Identity platform', demo: 'identity', stack: 'TypeScript, Angular, Neptune, SCIM, OAuth, MCP', text: 'At Aquera Labs I help bring identity data from Okta, Entra ID, BambooHR and greytHR into one trusted record, then map who can reach what in an access graph.' },
  { title: 'Fooddesk', demo: 'recipes', stack: 'React, Node.js, PHP, MySQL, Redis, AWS', text: 'Allergen data and digital recipes in one place for healthcare professionals. Built at Cedcoss and designed for more than 10,000 concurrent users.' },
  { title: 'AI code generator', demo: 'codegen', stack: 'Python, OpenAI', code: gh + 'AI-Code-Generator---AI-Agents', text: 'Describe an app in a sentence. The agent writes the files, installs the dependencies and opens it running in your browser.' },
  { title: 'Persona Bot', demo: 'persona', stack: 'Python, Flask, OpenAI', code: gh + 'Persona-Bot-UI', live: 'https://persona-bot-ui.onrender.com/', text: 'Ask a tech question and get the answer in the style of developer-educators Hitesh Choudhary or Piyush Garg.' },
  { title: 'Cloud storage', demo: 'storage', stack: 'Node.js, Express, AWS S3', code: gh + 'Amazon-S3-Simple-Cloud-Storage', text: 'An API to upload, organise and share files on S3, with JWT sign-in, permissions and unit tests.' },
  { title: 'Real-time chat', demo: 'chat', stack: 'React, Node.js, Socket.IO', code: gh + 'Real-Time-Chat-Application', text: 'Rooms and private messages that arrive the moment they are sent.' },
  { title: 'News aggregator', demo: 'news', stack: 'Node.js, Express', code: gh + 'News-Aggregator-API', text: 'Pick your topics and sources once. The API gathers matching stories from several news services.' },
];

export type Job = { place: string; role: string; when: string; text: string; points?: string[] };
export const jobs: Job[] = [
  { place: 'Aquera Labs', role: 'Member of Technical Staff (MTS-3)', when: 'March 2026 to now', text: 'Full-stack work on enterprise identity: who people are, what they can access, and how that changes when they join or leave.',
    points: ['Re-engineered the application around MCP, so AI-assisted workflows can use enterprise identity data', 'Built SSO and OAuth sign-in for employees, partners and contingent workers', 'Designed SCIM endpoints that automate provisioning and lifecycle changes', 'Built an access graph on Amazon Neptune linking identities, roles and resources'] },
  { place: 'Kabia Travels', role: 'Software Development Engineer 1', when: 'June 2024 to Feb 2026', text: 'Led a travel booking platform end to end, from frontend and APIs to production on AWS. Set up its CI/CD pipelines and used Redis for caching and real-time communication.' },
  { place: 'Cedcoss Technologies', role: 'Software Developer', when: 'June 2021 to Oct 2023', text: 'Led a team of three modernising backend systems, scaled the Fooddesk platform to more than 10,000 users and cut API response time by 30%.' },
  { place: 'Croblaze', role: 'Web Developer, intern', when: 'Feb to Sep 2020', text: 'Built responsive product and navigation pages for an online fruit and vegetable delivery service.' },
];
export const study = [
  ['B.Tech in Computer Science', 'IEC College of Engineering and Technology, 2017 to 2021'],
  ['Backend Engineering Certification', 'Airtribe, Oct 2023 to Apr 2024'],
];

export const tools: [string, string[]][] = [
  ['Build', ['TypeScript', 'JavaScript', 'React', 'Angular', 'Node.js', 'Express', 'PHP', 'GraphQL']],
  ['Identity', ['OAuth 2.0', 'SSO', 'SCIM', 'JWT', 'IAM', 'Okta', 'Microsoft Entra ID']],
  ['Data and cloud', ['PostgreSQL', 'MySQL', 'MongoDB', 'Neptune', 'Redis', 'Kafka', 'Elasticsearch', 'AWS', 'Docker', 'CI/CD']],
  ['AI', ['Model Context Protocol', 'AI agents', 'Claude Code', 'OpenAI Codex']],
];
