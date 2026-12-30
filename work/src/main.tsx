import { createRoot } from 'react-dom/client';
import { email } from '../../code/src/content';
import './index.css';
import offerly from './offerly.webp';
import offerlyPhone from './offerly-phone.webp';
import visora from './visora.webp';
import visoraPhone from './visora-phone.webp';

/* The live products. To add one, copy an entry and give it a look in index.css. */
const sites = [
  { name: 'Visora', look: 'visora', url: 'https://vision-board-jp8eu9.amplify.app', text: 'A vision board, planner and journal for all of 2027. The sun rises as you finish the day.', wide: visora, phone: visoraPhone, alt: 'Visora showing a day with habits and a rising sun, and a photo board on a phone' },
  { name: 'Offerly', look: 'offerly', url: 'https://job-tracker-eqo1cl.amplify.app', text: 'Finds jobs that fit your resume, helps you prepare, and follows each application to the offer.', wide: offerly, phone: offerlyPhone, alt: 'Offerly showing a list of applications, in light mode on a laptop and dark mode on a phone' },
];

const Work = () => (
  <>
    <header className="top">
      <h1>Work <span>by <a href="../">Siddharth Soni</a></span></h1>
      <nav aria-label="Main"><a href="../#work">All projects</a><a href={`mailto:${email}`}>Email me</a></nav>
    </header>
    <main>
      {sites.map((s) => (
        <article key={s.name} className={s.look}>
          <div className="say">
            <h2>{s.name}</h2>
            <p>{s.text}</p>
            <a className="open" href={s.url} target="_blank" rel="noreferrer">Open {s.name}<span className="sr-only"> (opens in a new tab)</span></a>
          </div>
          <div className="shots"><img className="wide" src={s.wide} width={1360} height={850} alt={s.alt} /><img className="phone" src={s.phone} width={520} height={1125} alt="" /></div>
        </article>
      ))}
    </main>
  </>
);
createRoot(document.getElementById('root')!).render(<Work />);
