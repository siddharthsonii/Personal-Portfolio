import { Drawer } from '@lucasmarkes/hairline/react';
import { Theme } from '@astryxdesign/core/theme';
import { Button } from '@astryxdesign/core/Button';
import { useState } from 'react';
import { directory, resumeDownload } from '../content';
import { house } from '../theme';
import { ResumeViewer } from './ResumeViewer';

export function Records() {
  const [reading, setReading] = useState(false);
  return (
    <section className="room" data-paint="aubergine">
      <h2>Tools I know <br />my way around</h2>
      <dl className="directory">{directory.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <div id="resume" className="resume">
        <Drawer className="drawer" label="A cabinet of three drawers that slide open under the pointer" />
        <div>
          <h2>The résumé is in the top drawer</h2>
          <p className="actions">
            <Theme theme={house} mode="dark"><Button label="Read it here" variant="primary" size="lg" onClick={() => setReading(true)} /></Theme>
            <a className="btn" href={resumeDownload} download="SiddharthSoni_Resume.pdf">Download the PDF</a>
          </p>
        </div>
      </div>
      <Theme theme={house} mode="dark"><ResumeViewer open={reading} onClose={() => setReading(false)} /></Theme>
    </section>
  );
}
