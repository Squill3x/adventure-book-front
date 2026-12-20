import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

export const AdventureTheme = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#fdf8ec',
      100: '#faefd0',
      200: '#f6e0a0',
      300: '#f2cb6b',
      400: '#eebf4d',
      500: '#e0a53a',
      600: '#c8892a',
      700: '#a96f20',
      800: '#87561c',
      900: '#6d461a',
      950: '#3d240b',
    },
  },
  components: {
    inputtext: {
      root: {
        background: 'var(--color-sand)',
        disabledBackground: 'var(--color-sand)',
        filledBackground: 'var(--color-sand)',
        filledHoverBackground: 'var(--color-sand)',
        filledFocusBackground: 'var(--color-sand)',
        borderColor: 'var(--color-line)',
        hoverBorderColor: 'var(--color-line)',
        focusBorderColor: 'var(--color-gold-500)',
        invalidBorderColor: '#dc2626',
        color: 'var(--color-ink)',
        placeholderColor: 'color-mix(in srgb, var(--color-ink-muted) 65%, transparent)',
        invalidPlaceholderColor: 'color-mix(in srgb, var(--color-ink-muted) 65%, transparent)',
        shadow: 'none',
        paddingX: '0.75rem',
        paddingY: '0.375rem',
        borderRadius: '0.5rem',
        focusRing: {
          width: '2px',
          style: 'solid',
          color: 'color-mix(in srgb, var(--color-gold-400) 45%, transparent)',
          offset: '1px',
          shadow: 'none',
        },
      },
    },
  },
});
