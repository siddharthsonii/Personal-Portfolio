# Siddharth Soni, portfolio

One scene runs behind the whole page: a lit doorway standing in water. Scrolling takes it from sunset, through night, to dawn.

React 19, TypeScript, Vite, Tailwind CSS, Motion and a WebGL shader.

    npm install
    npm run dev      # local development
    npm run build    # type check and production build into dist

- All text, projects, jobs and links: `src/content.ts`
- Page sections: `src/components/Sections.tsx`
- The sky, water and doorway: `src/sky.frag.ts`; how it moves with scrolling: `src/components/Sky.tsx`
- Project animations: `src/components/Demos.tsx`
- Colours and type: the `:root` block in `src/index.css`
- Resume: replace `public/SiddharthSoni_Resume.pdf`, keeping the same file name

## Earlier sites

- `/keyboard`: the 3D keyboard version, in `keyboard/src`
- `/lens`: the camera-lens version, in `lens/src`

Each has its own `content.ts`, so a change of job or link needs making in each.
