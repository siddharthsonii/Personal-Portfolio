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

/* The sentence under "What I pay attention to". Words in `heads` can be picked. `sees` says how strongly each one leans on other words, from 0 to 1.
   The weights are set by hand to show the idea. No model produced them. */
export const sentence = ['At', 'Aquera Labs', 'I decide', 'who', 'can', 'open', 'what:', 'one', 'sign-in', 'for', 'people,', 'SCIM', 'for their', 'accounts,', 'an', 'access graph', 'for the', 'map,', 'and', 'MCP', 'for the', 'AI agents.'];
export const heads: Record<string, { note: string; sees: Record<string, number> }> = {
  'Aquera Labs': { note: 'My team since March 2026. We build the platform that companies use to manage access.', sees: { 'I decide': 0.7, who: 1, open: 0.8, 'what:': 0.6 } },
  'sign-in': { note: 'SSO and OAuth, so employees, partners and contractors each sign in once.', sees: { 'people,': 1, who: 0.8, one: 0.6, 'accounts,': 0.4 } },
  SCIM: { note: 'Endpoints that create, update and remove accounts, so nobody has to do it by hand.', sees: { 'accounts,': 1, 'people,': 0.7, 'sign-in': 0.35 } },
  'access graph': { note: 'People, roles and resources joined up in Amazon Neptune, to answer who can reach what.', sees: { who: 0.9, 'what:': 1, 'map,': 0.7, open: 0.6 } },
  MCP: { note: 'The Model Context Protocol. I rebuilt the application around it, so AI tools have a proper way in.', sees: { 'AI agents.': 1, open: 0.7, can: 0.5, 'what:': 0.4 } },
  'AI agents.': { note: 'Agents need permissions too: a short list of tools, and nothing else.', sees: { MCP: 1, who: 0.8, can: 0.6, 'sign-in': 0.4 } },
};

/* `lamps` are the two lights on each project, right then left, as red, green and blue from 0 to 1. */
export type Lamps = [[number, number, number], [number, number, number]];
/* Projects with `points` are also on the Work page, at /work. */
/* `form` is the shape the figure takes beside each project. Shapes are drawn in figure.frag.ts. */
export type Project = { title: string; text: string; stack: string; form: number; lamps: Lamps; code?: string; live?: string; points?: string[] };
export const projects: Project[] = [
  { title: 'Planora', form: 12, lamps: [[1, 0.2, 0.44], [0.12, 0.6, 0.86]], stack: 'React, TypeScript, Node.js, PostgreSQL, AWS Amplify', live: 'https://planora.amplify.app', text: 'A planner for 2027 set on a roof in an old Indian city. Every habit you finish lifts your kite.', points: ['Ten pages, from habits and health to money and goals', 'The light over the city follows your clock', 'Cards you can move, and seven kites to choose from'] },
  { title: 'Visora', form: 10, lamps: [[1, 0.56, 0.3], [0.5, 0.26, 0.95]], stack: 'React, TypeScript, Node.js, PostgreSQL, AWS Amplify', live: 'https://vision-board-jp8eu9.amplify.app', text: 'A vision board, planner and journal for all of 2027. The sun rises as you finish the day.', points: ['A board of your own photos, saved as a wallpaper', 'Habits, a focus timer, goals and spending', 'Works offline, and opens on your phone or laptop'] },
  { title: 'Offerly', form: 11, lamps: [[1, 0.4, 0.14], [0.16, 0.5, 0.62]], stack: 'React, TypeScript, Node.js, PostgreSQL, AWS Amplify', live: 'https://job-tracker-eqo1cl.amplify.app', text: 'Finds jobs that fit your resume, helps you prepare, and follows each application to the offer.', points: ['Open jobs from company sites, scored against your resume', 'Interview rounds and practice questions for each job', 'Every application in one list, with its status'] },
  { title: 'Fooddesk', form: 2, lamps: [[1, 0.6, 0.12], [0.08, 0.72, 0.36]], stack: 'React, Node.js, PHP, MySQL, Redis, AWS', text: 'Allergen data and digital recipes for healthcare professionals. Built at Cedcoss for more than 10,000 users.' },
  { title: 'AI code generator', form: 3, lamps: [[1, 0.22, 0.55], [0.36, 0.28, 1]], stack: 'Python, OpenAI', code: gh + 'AI-Code-Generator---AI-Agents', text: 'Describe an app in a sentence. The agent writes it, installs it and opens it in your browser.' },
  { title: 'Persona Bot', form: 4, lamps: [[1, 0.48, 0.1], [0.04, 0.62, 0.72]], stack: 'Python, Flask, OpenAI', code: gh + 'Persona-Bot-UI', live: 'https://persona-bot-ui.onrender.com/', text: 'Tech answers in the style of the teachers Hitesh Choudhary and Piyush Garg.' },
  { title: 'Cloud storage', form: 5, lamps: [[0.62, 0.86, 1], [0.1, 0.32, 1]], stack: 'Node.js, Express, AWS S3', code: gh + 'Amazon-S3-Simple-Cloud-Storage', text: 'An API to upload, organise and share files, with sign-in, permissions and tests.' },
  { title: 'Real-time chat', form: 6, lamps: [[0.72, 1, 0.22], [0.04, 0.52, 0.9]], stack: 'React, Node.js, Socket.IO', code: gh + 'Real-Time-Chat-Application', text: 'Rooms and private messages that arrive the moment they are sent.' },
  { title: 'News aggregator', form: 7, lamps: [[1, 0.88, 0.7], [1, 0.14, 0.12]], stack: 'Node.js, Express', code: gh + 'News-Aggregator-API', text: 'Pick topics once. The API gathers matching stories from several services.' },
];

/* Newest first. `side` puts study on its own branch. */
export type Job = { side?: boolean; place: string; role: string; when: string; points: string[] };
export const jobs: Job[] = [
  { place: 'Aquera Labs', role: 'Member of Technical Staff 3 (MTS-3), Bengaluru', when: 'March 2026 to now', points: ['Full-stack and AI work on a platform that manages who can access what', 'Added a TypeScript layer and modernised the Angular frontend', 'Tuned Claude Code and MCP workflows to spend fewer tokens'] },
  { place: 'Kabia Travels', role: 'Software Development Engineer 1 (SDE-1), Remote', when: 'June 2024 to Feb 2026', points: ['Led a travel booking platform from first screen to release', 'Ran production on AWS EC2 and RDS, with Redis for speed', 'Set up CI/CD pipelines that cut manual release work'] },
  { side: true, place: 'Airtribe', role: 'Backend Engineering Certification, Bengaluru', when: 'Oct 2023 to Apr 2024', points: ['REST APIs, data modelling, Docker and AWS, practised on real projects'] },
  { place: 'Cedcoss', role: 'Software Developer, Lucknow', when: 'June 2021 to Oct 2023', points: ['Led a team of three developers', 'Cut API response time by 30%', 'Scaled Fooddesk to more than 10,000 users'] },
  { place: 'Croblaze', role: 'Web Developer, Intern', when: 'Feb to Sep 2020', points: ['Product and navigation pages for a fruit and vegetable delivery service'] },
  { side: true, place: 'IEC College', role: 'B.Tech in Computer Science, Greater Noida', when: '2017 to 2021', points: ['Graduated with a CGPA of 8.65'] },
];

/* The skills summary from the résumé, group by group. Read as imports: import { these } from 'there' */
export const tools: [string[], string][] = [
  [['HTML', 'CSS', 'JavaScript', 'TypeScript', 'PHP'], 'languages'],
  [['React.js', 'Node.js', 'Express.js', 'CodeIgniter 3'], 'frameworks'],
  [['SQL (MySQL, PostgreSQL)', 'NoSQL (MongoDB, Redis)', 'Graph (Neptune)'], 'databases'],
  [['Git', 'Bitbucket', 'CI/CD', 'Docker', 'Kafka', 'Elasticsearch', 'Linux', 'Postman'], 'tools & technologies'],
  [['AWS (EC2, Serverless, Lambda, RDS, S3, ECS, EBS, CloudWatch, SNS, SQS, Secrets Manager)'], 'cloud & architecture'],
  [['OAuth 2.0', 'Single Sign-On (SSO)', 'JWT', 'IAM'], 'authentication & identity'],
  [['RESTful APIs', 'GraphQL', 'Microservices Architecture', 'Data Structures and Algorithms'], 'architectural concepts'],
  [['Claude', 'Claude Code (CLI)', 'ChatGPT', 'OpenAI Codex', 'AI Agents', 'Model Context Protocol (MCP)', 'MCPJam'], 'AI & developer tools'],
];
