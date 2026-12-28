/* Everything you are likely to edit lives in this file. */
const gh = 'https://github.com/siddharthsonii/';

export const email = 'siddharth.soni588@gmail.com';
export const title = 'Full Stack AI Engineer';
export const resume = import.meta.env.VITE_RESUME_URL ?? '../SiddharthSoni_Resume.pdf';
export const resumeDownload = import.meta.env.VITE_RESUME_DOWNLOAD_URL ?? resume;

export const links = [
  ['LinkedIn', 'https://www.linkedin.com/in/siddharthsonii'],
  ['GitHub', gh],
  ['LeetCode', 'https://leetcode.com/u/siddharthsonii/'],
  ['X', 'https://twitter.com/siddharthsonii'],
  ['Instagram', 'https://www.instagram.com/siddharthsonii_'],
] as const;

export type DemoName = 'recipes' | 'codegen' | 'persona' | 'storage' | 'chat' | 'news';
export type Project = { title: string; text: string; stack: string; demo: DemoName; code?: string; live?: string };

export const projects: Project[] = [
  { title: 'Fooddesk', demo: 'recipes', stack: 'React, Node.js, PHP, MySQL, Redis, AWS', text: 'Allergen data and digital recipes in one place for healthcare professionals. Built at Cedcoss and designed for more than 10,000 concurrent users.' },
  { title: 'AI code generator', demo: 'codegen', stack: 'Python, OpenAI', code: gh + 'AI-Code-Generator---AI-Agents', text: 'Describe an app in a sentence. The agent writes the files, installs the dependencies and opens it running in your browser.' },
  { title: 'Persona Bot', demo: 'persona', stack: 'Python, Flask, OpenAI', code: gh + 'Persona-Bot-UI', live: 'https://persona-bot-ui.onrender.com/', text: 'Ask a tech question and get the answer in the style of developer-educators Hitesh Choudhary or Piyush Garg.' },
  { title: 'Cloud storage', demo: 'storage', stack: 'Node.js, Express, AWS S3', code: gh + 'Amazon-S3-Simple-Cloud-Storage', text: 'An API to upload, organise and share files on S3, with JWT sign-in, permissions and unit tests.' },
  { title: 'Real-time chat', demo: 'chat', stack: 'React, Node.js, Socket.IO', code: gh + 'Real-Time-Chat-Application', text: 'Rooms and private messages that arrive the moment they are sent.' },
  { title: 'News aggregator', demo: 'news', stack: 'Node.js, Express', code: gh + 'News-Aggregator-API', text: 'Pick your topics and sources once. The API gathers matching stories from several news services.' },
];

export type Job = { place: string; role: string; when: string; where: string; text: string; points: string[] };
export const jobs: Job[] = [
  { place: 'Aquera Labs', role: 'Member of Technical Staff 3 (MTS-3)', when: 'March 2026 to now', where: 'Bengaluru', text: 'Full-stack and AI work on a platform that manages who can access what across a company.',
    points: ['Reworked the application around the Model Context Protocol, so AI-assisted workflows can use its data', 'Built SSO and OAuth sign-in for employees, partners and contractors', 'Designed SCIM endpoints that create, update and remove user accounts automatically', 'Built an access graph showing how people, roles and resources connect', 'Added a TypeScript layer and modernised the frontend with help from Claude tools'] },
  { place: 'Kabia Travels', role: 'Software Development Engineer 1 (SDE-1)', when: 'June 2024 to Feb 2026', where: 'Remote', text: 'Led a travel booking platform end to end.',
    points: ['Owned the frontend, backend, API integrations and production releases', 'Ran production on AWS EC2 and RDS, including environments and domain setup', 'Set up CI/CD pipelines that cut manual release work', 'Used Redis for caching and real-time communication, to keep responses quick under heavier traffic'] },
  { place: 'Cedcoss Technologies', role: 'Software Developer', when: 'June 2021 to Oct 2023', where: 'Lucknow', text: 'Built and modernised backend systems, and led a team of three developers.',
    points: ['Scaled the Fooddesk platform to more than 10,000 users, adding allergen data and digital recipes', 'Cut API response time by 30% through profiling, faster queries and Redis caching', 'Modernised services in PHP, CodeIgniter and Node.js, with React for the interface', 'Deployed and maintained services on AWS EC2 and S3'] },
  { place: 'Croblaze', role: 'Web Developer, Intern', when: 'Feb to Sep 2020', where: 'Greater Noida', text: 'Built responsive product and navigation pages for an online fruit and vegetable delivery service.', points: [] },
];
export const study = [['B.Tech in Computer Science', 'IEC College of Engineering and Technology, 2017 to 2021']];

/* What the Airtribe course covered, in the order a request travels through a backend. */
export const lessons = [
  { name: 'API', text: 'Designing REST APIs that are clear to use and easy to extend.', with: 'Node.js, Express' },
  { name: 'Cache', text: 'Keeping frequent answers close, so the database does less.', with: 'Redis' },
  { name: 'Database', text: 'Choosing between documents and tables, and modelling data for each.', with: 'MongoDB, SQL' },
  { name: 'Container', text: 'Packaging services so they run the same way everywhere.', with: 'Docker' },
  { name: 'Cloud', text: 'Running, storing and scaling it all as separate services.', with: 'AWS EC2, S3, Lambda' },
];

/* The skills summary from the résumé, group by group. */
export const tools: [string, string[]][] = [
  ['Languages', ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'PHP']],
  ['Frameworks', ['React.js', 'Node.js', 'Express.js', 'CodeIgniter 3']],
  ['Databases', ['SQL (MySQL, PostgreSQL)', 'NoSQL (MongoDB, Redis)', 'Graph (Neptune)']],
  ['Tools & technologies', ['Git', 'Bitbucket', 'CI/CD', 'Docker', 'Kafka', 'Elasticsearch', 'Linux', 'Postman']],
  ['Cloud & architecture', ['AWS', 'EC2', 'Serverless', 'Lambda', 'RDS', 'S3', 'ECS', 'EBS', 'CloudWatch', 'SNS', 'SQS', 'Secrets Manager']],
  ['Authentication & identity', ['OAuth 2.0', 'Single Sign-On (SSO)', 'JWT', 'IAM']],
  ['Architectural concepts', ['RESTful APIs', 'GraphQL', 'Microservices Architecture', 'Data Structures and Algorithms']],
  ['AI & developer tools', ['Claude', 'Claude Code (CLI)', 'ChatGPT', 'OpenAI Codex', 'AI Agents', 'Model Context Protocol (MCP)', 'MCPJam']],
];
