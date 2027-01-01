/* Everything you are likely to edit on this page. Jobs, projects, links and tools come from code/src/content.ts. */

/** The colour of the laptop, and the other finishes people can pick. */
export const finishes = [['Copper', '#e2622b'], ['Silver', '#d9d9dc'], ['Graphite', '#55524f']] as const;

/** What the laptop says, line by line. */
export const intro: { text: string }[] = [
  { text: 'Hi, I’m Siddharth.' },
  { text: 'I’m a full stack AI engineer in Bengaluru.' },
  { text: 'At Aquera Labs, I work on a platform that manages who can access what.' },
  { text: 'I also build my own products: Planora, Visora and Offerly.' },
  { text: 'Scroll down and have a look.' },
  { text: 'And if you like what you see, say hello.' },
];

/** Your own voice. Put the file in `public`, then write { src: '../intro.m4a' } here.
    `starts` is the second at which each line begins. Without it the lines are spread by their length.
    While this is null, the browser reads the lines aloud. */
export const recording: { src: string; starts?: number[] } | null = null;

export const line = 'Full stack engineer. AI on the inside.';

/** The big paragraph that fills in as you scroll. */
export const about = 'I like the whole job, from the first screen to the server it runs on. By day I build a platform at Aquera Labs that decides who can open what, for people and for AI agents. In my own time I build products that I use every day.';

/** Cards under "Get the highlights". `big` is set very large. */
export const highlights: { big: string; text: string; look: 'white' | 'orange' | 'dark' | 'sand' }[] = [
  { big: '3 live products', text: 'Planora, Visora and Offerly. Designed, built and hosted by me.', look: 'orange' },
  { big: '10,000+ users', text: 'Fooddesk at Cedcoss, allergen data and recipes for healthcare professionals.', look: 'white' },
  { big: '30% faster', text: 'API responses at Cedcoss, where I also led a team of three developers.', look: 'dark' },
  { big: 'One sign-in', text: 'SSO, OAuth and SCIM at Aquera Labs, so everyone reaches what they should, and nothing else.', look: 'sand' },
  { big: 'First screen to release', text: 'I led the travel booking platform at Kabia Travels, and ran it on AWS.', look: 'white' },
];

/** The laptop comes apart. Each part stands for one kind of work, in the order they appear. */
export const inside = [
  { title: 'The screen', text: 'Everything people see and touch. Fast pages that work on a phone, a tablet and a monitor.', with: 'React, TypeScript, JavaScript, HTML, CSS' },
  { title: 'The key', text: 'Who gets in, and what they can open. This is my day job.', with: 'OAuth 2.0, SSO, JWT, IAM' },
  { title: 'The chip', text: 'AI that does real work, with a short list of tools and clear limits.', with: 'Claude, OpenAI, AI agents, MCP' },
  { title: 'The battery', text: 'What keeps it all running at night, when nobody is watching.', with: 'AWS, Docker, Kafka, CI/CD, Linux' },
  { title: 'The base', text: 'The data and APIs that everything else stands on.', with: 'Node.js, PostgreSQL, MySQL, MongoDB, Redis, Neptune' },
];
