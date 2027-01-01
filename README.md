# Siddharth Soni, portfolio

React 19, TypeScript, Vite, Tailwind CSS, React Three Fiber, Motion and Lenis.

    npm install
    npm run dev      # local development
    npm run build    # type check and production build into dist

The home page is a small robot sculpted in WebGL and printed in its own source code, which turns into a new object for each project. Its text lives in `code/src/content.ts`, its sections in `code/src/components/Sections.tsx`, and its shapes in `code/src/figure.frag.ts`. It is also served at `/code`, for links already shared. `index.html` and `code/index.html` load the same site, so change both when editing the page title or description.

Resume: replace `public/SiddharthSoni_Resume.pdf`, keeping the same file name. Every site uses it.

## Work page

`/work` shows the live products, Planora, Visora and Offerly, in the design of the home page. It uses the same components and text: any project with `points` in `code/src/content.ts` appears there. The page itself is `work/src/main.tsx`.

An address that starts with `work.`, or `siddharthsonii-work.vercel.app`, opens this page once it is added to the project under Domains in Vercel. The rule is in `vercel.json`.

## Studio site

`/studio` is a quiet, bright product page with one 3D laptop. It opens, turns to show the live products, and comes apart to show what each part of the work is. The laptop is built from code: there are no model or video files.

- Text, highlights, laptop colours and the spoken intro: `studio/src/content.ts`
- Your own voice: put a recording in `public` and set `recording` in the same file. Until then the browser reads the lines aloud, and a browser without a voice shows them as captions
- The laptop: `studio/src/laptop.ts`. Light and camera: `studio/src/stage.ts`. What happens on scroll: `studio/src/main.tsx`
- Jobs, projects, tools and links come from `code/src/content.ts`

## Keyboard site

The earlier home page, with the 3D keyboard, is served at `/keyboard` from `keyboard/index.html`.

- All text, projects, jobs and links: `src/content.ts`
- Prompt answers: the `answers` list in `src/content.ts` (pre-written, no live model)
- Project animations: `src/components/Demos.tsx`
- The 3D keyboard: `src/components/KeyboardScene.tsx`
- Colours and type: `src/index.css`

## Lens site

The earlier camera-lens version is served at `/lens`. Its code and text live in `lens/src`, with its content in `lens/src/content.ts`.

## Door site

The dusk version is served at `/door`: one scene of a lit doorway in water that moves from sunset, through night, to dawn. Its text lives in `door/src/content.ts`, its sections in `door/src/components/Sections.tsx`, and its sky in `door/src/sky.frag.ts` and `door/src/components/Sky.tsx`.
