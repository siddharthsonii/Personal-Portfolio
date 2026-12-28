/* Everything you are likely to edit lives in this file. */
const gh = 'https://github.com/siddharthsonii/';

export const email = 'siddharth.soni588@gmail.com';
export const resume = import.meta.env.VITE_RESUME_URL ?? 'SiddharthSoni_Resume.pdf';
export const resumeDownload = import.meta.env.VITE_RESUME_DOWNLOAD_URL ?? resume;

export const links = [
  ['LinkedIn', 'https://www.linkedin.com/in/siddharthsonii'],
  ['GitHub', gh],
  ['LeetCode', 'https://leetcode.com/u/siddharthsonii/'],
  ['X', 'https://twitter.com/siddharthsonii'],
  ['Instagram', 'https://www.instagram.com/siddharthsonii_'],
] as const;

/* The front desk: who is asking, and which doors open for them. The company is made up. */
export const rooms = ['Email', 'Source code', 'Payroll', 'Design files', 'Partner portal', 'Customer data', 'Support desk', 'Admin console'] as const;
export type Room = (typeof rooms)[number];
export type Visitor = { who: string; opens: Room[]; why: string };
export const visitors: Visitor[] = [
  { who: 'An employee', opens: ['Email', 'Source code', 'Design files', 'Support desk'], why: 'Signs in once with SSO. The role decides the rest, and payroll stays shut.' },
  { who: 'A partner', opens: ['Partner portal', 'Support desk'], why: 'Signs in with their own company’s account and sees only what was shared.' },
  { who: 'A contractor', opens: ['Email', 'Design files'], why: 'Gets the doors the job needs, for as long as the job lasts.' },
  { who: 'An AI agent', opens: ['Support desk', 'Customer data'], why: 'Comes in through the Model Context Protocol, with a short list of tools and nothing else.' },
  { who: 'Someone who left', opens: [], why: 'SCIM removes the account, and every door shuts.' },
];
export const built = [
  ['One sign-in', 'SSO and OAuth for employees, partners and contractors.'],
  ['Accounts that manage themselves', 'SCIM endpoints that create, update and remove users.'],
  ['One record per person', 'Okta, Entra ID, BambooHR and greytHR reconciled into one identity.'],
  ['A map of who can open what', 'An access graph of people, roles and resources, on Amazon Neptune.'],
  ['A way in for AI', 'The application rebuilt around the Model Context Protocol.'],
] as const;

export type DemoName = 'recipes' | 'codegen' | 'persona' | 'storage' | 'chat' | 'news';
export type Project = { title: string; text: string; stack: string; demo: DemoName; paint: string; code?: string; live?: string };
export const projects: Project[] = [
  { title: 'Fooddesk', demo: 'recipes', paint: 'marigold', stack: 'React, Node.js, PHP, MySQL, Redis, AWS', text: 'Allergen data and digital recipes for healthcare professionals. Built at Cedcoss for more than 10,000 users.' },
  { title: 'AI code generator', demo: 'codegen', paint: 'bottle', stack: 'Python, OpenAI', code: gh + 'AI-Code-Generator---AI-Agents', text: 'Describe an app in a sentence. The agent writes it, installs it and opens it in your browser.' },
  { title: 'Persona Bot', demo: 'persona', paint: 'vermilion', stack: 'Python, Flask, OpenAI', code: gh + 'Persona-Bot-UI', live: 'https://persona-bot-ui.onrender.com/', text: 'Tech answers in the style of the teachers Hitesh Choudhary and Piyush Garg.' },
  { title: 'Cloud storage', demo: 'storage', paint: 'turquoise', stack: 'Node.js, Express, AWS S3', code: gh + 'Amazon-S3-Simple-Cloud-Storage', text: 'An API to upload, organise and share files, with sign-in, permissions and tests.' },
  { title: 'Real-time chat', demo: 'chat', paint: 'aubergine', stack: 'React, Node.js, Socket.IO', code: gh + 'Real-Time-Chat-Application', text: 'Rooms and private messages that arrive the moment they are sent.' },
  { title: 'News aggregator', demo: 'news', paint: 'lime', stack: 'Node.js, Express', code: gh + 'News-Aggregator-API', text: 'Pick topics once. The API gathers matching stories from several services.' },
];

/* The building, top floor first. */
export type Floor = { place: string; role: string; when: string; points: string[] };
export const floors: Floor[] = [
  { place: 'Aquera Labs', role: 'Member of Technical Staff (MTS-3), Bengaluru', when: 'March 2026 to now', points: ['Full-stack and AI work on a platform that manages who can access what', 'Added a TypeScript layer and modernised the Angular frontend', 'Tuned Claude Code and MCP workflows to spend fewer tokens'] },
  { place: 'Kabia Travels', role: 'Software Development Engineer 1, remote', when: 'June 2024 to Feb 2026', points: ['Led a travel booking platform from first screen to release', 'Ran production on AWS EC2 and RDS, with Redis for speed', 'Set up CI/CD pipelines that cut manual release work'] },
  { place: 'Airtribe', role: 'Backend Engineering Certification', when: 'Oct 2023 to Apr 2024', points: ['REST APIs, data modelling, Docker and AWS, practised on real projects'] },
  { place: 'Cedcoss', role: 'Software Developer, Lucknow', when: 'June 2021 to Oct 2023', points: ['Led a team of three developers', 'Cut API response time by 30%', 'Scaled Fooddesk to more than 10,000 users'] },
  { place: 'Croblaze', role: 'Web Developer, intern', when: 'Feb to Sep 2020', points: ['Product and navigation pages for a fruit and vegetable delivery service'] },
  { place: 'IEC College', role: 'B.Tech in Computer Science, Greater Noida', when: '2017 to 2021', points: ['Graduated with a CGPA of 8.65'] },
];

export const directory: [string, string][] = [
  ['Code', 'TypeScript, JavaScript, React, Angular, Node.js, Express, PHP, GraphQL'],
  ['Access', 'OAuth 2.0, SSO, SCIM, JWT, IAM'],
  ['Data', 'PostgreSQL, MySQL, MongoDB, Neptune, Redis, Kafka, Elasticsearch'],
  ['Cloud', 'AWS, Docker, CI/CD, Linux'],
  ['AI', 'MCP, AI agents, Claude Code, OpenAI Codex'],
];
