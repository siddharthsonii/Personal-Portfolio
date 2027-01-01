/* Everything you are likely to edit on this page. Jobs, projects, links and tools come from code/src/content.ts. */
import type { Gesture } from './character';

/** How the character looks. `beard` runs from 0 (none) to 1 (full). */
export const look = { skin: '#c68658', hair: '#1d1412', eyes: '#4a2a18', beard: 0.55, top: '#fff0d6', trousers: '#16204f', accent: '#ffb03a' };

/** What he says, line by line, and what his hands do meanwhile. */
export const intro: { text: string; does: Gesture }[] = [
  { text: 'Hi, I’m Siddharth.', does: 'hello' },
  { text: 'I’m a full stack AI engineer in Bengaluru.', does: 'me' },
  { text: 'At Aquera Labs, I work on a platform that manages who can access what.', does: 'talk' },
  { text: 'I also build my own products: Planora, Visora and Offerly.', does: 'show' },
  { text: 'Scroll down and have a look.', does: 'down' },
  { text: 'And if you like what you see, say hello.', does: 'wave' },
];

/** Your own voice. Put the file in `public`, then write { src: '../intro.m4a' } here.
    `starts` is the second at which each line begins. Without it the lines are spread by their length.
    While this is null, the browser reads the lines aloud. */
export const recording: { src: string; starts?: number[] } | null = null;

export const headline = 'Siddharth Soni';
export const line = 'I build products end to end, and the AI inside them.';
