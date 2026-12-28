import { defineTheme } from '@astryxdesign/core/theme';

/* Astryx components (buttons in the résumé section, the résumé dialog) wear the night palette. */
export const theme = defineTheme({
  name: 'code',
  tokens: {
    '--color-background-surface': 'var(--color-night)', '--color-background-body': 'var(--color-night)',
    '--color-text-primary': 'var(--color-cloud)', '--color-accent': 'var(--color-warm)', '--color-on-accent': 'var(--color-ink)',
    '--color-border': 'var(--color-cloud)', '--font-family-body': 'var(--font-body)', '--font-family-heading': 'var(--font-body)',
    '--size-element-lg': '48px', '--radius-element': '4px',
  },
  components: { button: { base: { fontSize: '18px', fontWeight: '600', paddingInline: '24px' } } },
});
