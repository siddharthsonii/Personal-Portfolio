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

/* Answers shown by the prompt on the first screen. The first entry whose pattern matches wins. */
export const answers: { ask: string; match: RegExp; say: string }[] = [
  { ask: 'what do you build?', match: /build|project|made|portfolio|do you do/i, say: 'Web platforms, APIs and AI-assisted systems. One of them turns a sentence into a running app.' },
  { ask: 'how do you use ai?', match: /\bai\b|agent|mcp|claude|gpt|llm|model/i, say: 'I connect agents to real data through the Model Context Protocol, and use Claude Code to refactor and build interface components.' },
  { ask: 'where have you worked?', match: /work|job|compan|experience|aquera|kabia|cedcoss|career/i, say: 'Aquera Labs now. Before that Kabia Travels and Cedcoss, where I led a team of three.' },
  { ask: 'which stack do you like?', match: /stack|tech|tool|skill|language|react|node|typescript/i, say: 'TypeScript, Node.js and React, with PostgreSQL, Redis and AWS behind them.' },
  { ask: 'how do i reach you?', match: /contact|reach|email|mail|hire|talk|hello|\bhi\b|hey/i, say: 'siddharth.soni588@gmail.com, or LinkedIn. Both are at the end of this page.' },
  { ask: 'what else do you enjoy?', match: /enjoy|hobb|fun|free time|photo|travel|yourself|who are you/i, say: 'Photography and travelling. I grew up in Jhansi and live in Bengaluru.' },
  { ask: 'where is your resume?', match: /resume|cv/i, say: 'Further down this page. You can read it or download the PDF.' },
];
export const noAnswer = 'I don’t have an answer for that here. Try asking about my projects, AI, experience or stack.';

/* How AI fits into the work. Each has a short sample session shown beside it. */
export const aiWork: { title: string; text: string; run: [string, string][] }[] = [
  { title: 'Agents that can reach real data', text: 'At Aquera Labs I reworked an application around the Model Context Protocol, so AI-assisted workflows can use its data safely through defined tools.',
    run: [['you', 'Who joined the design team this month?'], ['tool', 'people.search  team: design'], ['tool', 'people.joined  since: 1st'], ['out', 'Two people. Both have the right access.']] },
  { title: 'A coding partner in the terminal', text: 'I use Claude Code to refactor, build interface components and tidy up types, and tune those workflows so they spend fewer tokens.',
    run: [['you', 'Move this route to TypeScript'], ['tool', 'read   routes/booking.js'], ['tool', 'write  routes/booking.ts'], ['tool', 'test   18 passed'], ['out', 'Done. One unsafe null found and fixed.']] },
  { title: 'A sentence in, an app out', text: 'My AI code generator plans a project, writes its files, installs what it needs and opens the result in the browser.',
    run: [['you', 'A to-do list in React'], ['tool', 'plan   4 files'], ['tool', 'write  App.jsx, Todo.jsx'], ['tool', 'run    npm install'], ['out', 'Running in your browser.']] },
];

/* Career as a git graph, newest first. `side` entries sit on a branch that merges back. */
export type Commit = { place: string; role: string; when: string; text: string; points?: string[]; side?: string; head?: boolean };
export const commits: Commit[] = [
  { place: 'Aquera Labs', head: true, role: 'Member of Technical Staff 3 (MTS-3)', when: 'March 2026 to now', text: 'Full-stack and AI work on a platform that manages who can access what across a company.',
    points: ['Reworked the application around the Model Context Protocol', 'Built SSO and OAuth sign-in for employees, partners and contractors', 'Designed SCIM endpoints that manage user accounts automatically', 'Built an access graph of how people, roles and resources connect'] },
  { place: 'Kabia Travels', role: 'Software Development Engineer 1 (SDE-1), Remote', when: 'June 2024 to Feb 2026', text: 'Led a travel booking platform end to end.',
    points: ['Owned the frontend, backend, API integrations and releases', 'Ran production on AWS EC2 and RDS', 'Set up CI/CD pipelines that cut manual release work', 'Used Redis for caching and real-time communication'] },
  { place: 'Airtribe', side: 'backend-engineering', role: 'Backend Engineering Certification, Bengaluru', when: 'Oct 2023 to Apr 2024', text: 'Learned to follow a request all the way through a backend, and practised on real-world projects.',
    points: ['Designing REST APIs with Node.js and Express', 'Modelling data in MongoDB and SQL, with Redis in front', 'Packaging services with Docker', 'Running them on AWS with EC2, S3 and Lambda'] },
  { place: 'Cedcoss Technologies', role: 'Software Developer', when: 'June 2021 to Oct 2023', text: 'Built and modernised backend systems, and led a team of three developers.',
    points: ['Scaled the Fooddesk platform to more than 10,000 users', 'Cut API response time by 30% with profiling, faster queries and caching', 'Modernised services in PHP, CodeIgniter and Node.js, with React in front'] },
  { place: 'Croblaze', side: 'internship', role: 'Web Developer, Intern', when: 'Feb to Sep 2020', text: 'Built responsive product and navigation pages for an online fruit and vegetable delivery service.' },
  { place: 'IEC College', role: 'B.Tech in Computer Science', when: '2017 to 2021', text: 'IEC College of Engineering and Technology, Greater Noida. Where it all started.' },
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
