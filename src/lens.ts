/** Small shared state between the page and the 3D lens. */
export const lens = { shutter: 0, hero: 0, contact: 0, x: 0, y: 0 };
export const fireShutter = () => { lens.shutter = 1; };
