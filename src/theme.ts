import { defineTheme } from '@astryxdesign/core/theme';

/* Astryx components (buttons in the records room, the résumé dialog) wear the aubergine room's paint. */
export const house = defineTheme({
  name: 'house',
  tokens: {
    '--color-background-surface': 'var(--color-aubergine)', '--color-background-body': 'var(--color-aubergine)',
    '--color-text-primary': 'var(--color-lime-pale)', '--color-accent': 'var(--color-marigold)', '--color-on-accent': 'var(--color-ink)',
    '--color-border': 'var(--color-lime-pale)', '--font-family-body': 'var(--font-body)', '--font-family-heading': 'var(--font-body)',
    '--size-element-lg': '48px', '--radius-element': '4px',
  },
  components: { button: { base: { fontSize: '19px', fontWeight: '600', paddingInline: '24px' } } },
});
