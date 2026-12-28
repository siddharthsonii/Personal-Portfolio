/* Everything you are likely to edit lives in this file. */
const gh = 'https://github.com/siddharthsonii/';

export const email = 'siddharth.soni588@gmail.com';
export const resume = import.meta.env.VITE_RESUME_URL ?? '../SiddharthSoni_Resume.pdf';
export const resumeDownload = import.meta.env.VITE_RESUME_DOWNLOAD_URL ?? resume;

export const links = [
  ['LinkedIn', 'https://www.linkedin.com/in/siddharthsonii'],
  ['GitHub', gh],
  ['LeetCode', 'https://leetcode.com/u/siddharthsonii/'],
  ['X', 'https://twitter.com/siddharthsonii'],
  ['Instagram', 'https://www.instagram.com/siddharthsonii_'],
] as const;

/* The constellation: who is asking, and which stars light up for them. The company is made up. Positions are percentages. */
export const rooms = { Email: [12, 24], 'Source code': [35, 9], Payroll: [66, 13], 'Design files': [88, 31], 'Partner portal': [87, 66], 'Customer data': [64, 86], 'Support desk': [32, 82], 'Admin console': [11, 60] } as const;
export type Room = keyof typeof rooms;
export type Visitor = { who: string; opens: Room[]; why: string };
export const visitors: Visitor[] = [
  { who: 'An employee', opens: ['Email', 'Source code', 'Design files', 'Support desk'], why: 'Signs in once with SSO. The role decides the rest, and payroll stays dark.' },
  { who: 'A partner', opens: ['Partner portal', 'Support desk'], why: 'Signs in with their own company’s account and sees only what was shared.' },
  { who: 'A contractor', opens: ['Email', 'Design files'], why: 'Gets what the job needs, for as long as the job lasts.' },
  { who: 'An AI agent', opens: ['Support desk', 'Customer data'], why: 'Comes in through the Model Context Protocol, with a short list of tools and nothing else.' },
  { who: 'Someone who left', opens: [], why: 'SCIM removes the account, and every light goes out.' },
];
export const built = [
  ['One sign-in', 'SSO and OAuth for employees, partners and contractors.'],
  ['Accounts that manage themselves', 'SCIM endpoints that create, update and remove users.'],
  ['One record per person', 'Okta, Entra ID, BambooHR and greytHR reconciled into one identity.'],
  ['A map of who can open what', 'An access graph of people, roles and resources, on Amazon Neptune.'],
  ['A way in for AI', 'The application rebuilt around the Model Context Protocol.'],
] as const;

export type DemoName = 'recipes' | 'codegen' | 'persona' | 'storage' | 'chat' | 'news';
export type Project = { title: string; text: string; stack: string; demo: DemoName; code?: string; live?: string };
export const projects: Project[] = [
  { title: 'Fooddesk', demo: 'recipes', stack: 'React, Node.js, PHP, MySQL, Redis, AWS', text: 'Allergen data and digital recipes for healthcare professionals. Built at Cedcoss for more than 10,000 users.' },
  { title: 'AI code generator', demo: 'codegen', stack: 'Python, OpenAI', code: gh + 'AI-Code-Generator---AI-Agents', text: 'Describe an app in a sentence. The agent writes it, installs it and opens it in your browser.' },
  { title: 'Persona Bot', demo: 'persona', stack: 'Python, Flask, OpenAI', code: gh + 'Persona-Bot-UI', live: 'https://persona-bot-ui.onrender.com/', text: 'Tech answers in the style of the teachers Hitesh Choudhary and Piyush Garg.' },
  { title: 'Cloud storage', demo: 'storage', stack: 'Node.js, Express, AWS S3', code: gh + 'Amazon-S3-Simple-Cloud-Storage', text: 'An API to upload, organise and share files, with sign-in, permissions and tests.' },
  { title: 'Real-time chat', demo: 'chat', stack: 'React, Node.js, Socket.IO', code: gh + 'Real-Time-Chat-Application', text: 'Rooms and private messages that arrive the moment they are sent.' },
  { title: 'News aggregator', demo: 'news', stack: 'Node.js, Express', code: gh + 'News-Aggregator-API', text: 'Pick topics once. The API gathers matching stories from several services.' },
];

/* Newest first. `year` is the big numeral shown beside the entry. */
export type Job = { year: string; place: string; role: string; when: string; points: string[] };
export const jobs: Job[] = [
  { year: '2026', place: 'Aquera Labs', role: 'Member of Technical Staff 3 (MTS-3), Bengaluru', when: 'March 2026 to now', points: ['Full-stack and AI work on a platform that manages who can access what', 'Added a TypeScript layer and modernised the Angular frontend', 'Tuned Claude Code and MCP workflows to spend fewer tokens'] },
  { year: '2024', place: 'Kabia Travels', role: 'Software Development Engineer 1 (SDE-1), Remote', when: 'June 2024 to Feb 2026', points: ['Led a travel booking platform from first screen to release', 'Ran production on AWS EC2 and RDS, with Redis for speed', 'Set up CI/CD pipelines that cut manual release work'] },
  { year: '2023', place: 'Airtribe', role: 'Backend Engineering Certification, Bengaluru', when: 'Oct 2023 to Apr 2024', points: ['REST APIs, data modelling, Docker and AWS, practised on real projects'] },
  { year: '2021', place: 'Cedcoss', role: 'Software Developer, Lucknow', when: 'June 2021 to Oct 2023', points: ['Led a team of three developers', 'Cut API response time by 30%', 'Scaled Fooddesk to more than 10,000 users'] },
  { year: '2020', place: 'Croblaze', role: 'Web Developer, Intern', when: 'Feb to Sep 2020', points: ['Product and navigation pages for a fruit and vegetable delivery service'] },
  { year: '2017', place: 'IEC College', role: 'B.Tech in Computer Science, Greater Noida', when: '2017 to 2021', points: ['Graduated with a CGPA of 8.65'] },
];

/* The skills summary from the résumé, group by group. */
export const tools: [string, string][] = [
  ['Languages', 'HTML, CSS, JavaScript, TypeScript, PHP'],
  ['Frameworks', 'React.js, Node.js, Express.js, CodeIgniter 3'],
  ['Databases', 'SQL (MySQL, PostgreSQL), NoSQL (MongoDB, Redis), Graph (Neptune)'],
  ['Tools & technologies', 'Git, Bitbucket, CI/CD, Docker, Kafka, Elasticsearch, Linux, Postman'],
  ['Cloud & architecture', 'AWS (EC2, Serverless, Lambda, RDS, S3, ECS, EBS, CloudWatch, SNS, SQS, Secrets Manager)'],
  ['Authentication & identity', 'OAuth 2.0, Single Sign-On (SSO), JWT, IAM'],
  ['Architectural concepts', 'RESTful APIs, GraphQL, Microservices Architecture, Data Structures and Algorithms'],
  ['AI & developer tools', 'Claude, Claude Code (CLI), ChatGPT, OpenAI Codex, AI Agents, Model Context Protocol (MCP), MCPJam'],
];
