import type { Vector3 } from 'three';
import { click } from './sound';

/** Shared between the prompt and the 3D keyboard. Ids are characters, or names such as "enter". */
export type Hit = { id: string; at: number };
export const board = { held: new Map<string, number>(), hits: [] as Hit[], scroll: 0, tap: null as Vector3 | null, x: 0, y: 0, typed: null as null | ((id: string) => void) };

const now = () => performance.now();
export function press(id: string, ms = 120) {
  if (board.scroll < 0.12 && !isDown(id)) click(id === ' ' || id === 'enter');
  board.held.set(id, now() + ms); board.hits.unshift({ id, at: now() }); board.hits.length = Math.min(board.hits.length, 6);
}
export function release(id: string) { board.held.set(id, now() + 40); }
export const isDown = (id: string) => (board.held.get(id) ?? 0) > now();

const named: Record<string, string> = { Space: ' ', Enter: 'enter', Backspace: 'backspace', Tab: 'tab', CapsLock: 'caps', ShiftLeft: 'shift', ShiftRight: 'shift2', ControlLeft: 'ctrl', ControlRight: 'ctrl2', AltLeft: 'alt', AltRight: 'alt2', MetaLeft: 'cmd', MetaRight: 'cmd2', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backquote: '`' };
export const fromCode = (code: string) => named[code] ?? (/^(Key|Digit)(.)$/.exec(code)?.[2].toLowerCase() || '');
