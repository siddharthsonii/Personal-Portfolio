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

export const jobs = [
  { place: 'Aquera Labs', role: 'Member of Technical Staff (MTS-3)', when: 'Now', text: 'Bengaluru' },
  { place: 'Kabia Travels', role: 'Software Development Engineer 1', when: 'From June 2024', text: 'Led development of a travel booking platform across frontend, backend and deployment. Set up its CI/CD pipelines and real-time messaging on Redis and AWS.' },
  { place: 'Cedcoss Technologies', role: 'Software Developer', when: '2021 to 2023', text: 'Led a team of three on backend systems, scaled the Fooddesk platform to more than 10,000 users and cut API response time by 30%.' },
  { place: 'Croblaze', role: 'Web Developer, intern', when: '2020', text: 'Built responsive pages, tuned for load speed and cross-browser support.' },
];
export const study = [
  ['B.Tech in Computer Science', 'IEC College of Engineering and Technology, 2017 to 2021'],
  ['Backend Engineering Certification', 'Airtribe, 2023 to 2024'],
];

export const tools: [string, string[]][] = [
  ['Interface', ['React', 'TypeScript', 'JavaScript', 'HTML', 'CSS']],
  ['Server', ['Node.js', 'Express', 'PHP', 'CodeIgniter 3', 'REST APIs', 'GraphQL', 'Microservices']],
  ['Data', ['MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Elasticsearch', 'Kafka']],
  ['Delivery', ['AWS EC2', 'Lambda', 'S3', 'RDS', 'Docker', 'CI/CD', 'Linux', 'Mocha', 'Chai']],
];
