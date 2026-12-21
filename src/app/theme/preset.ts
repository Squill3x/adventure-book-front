import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

// const goldGradient =
//   'linear-gradient(90deg, var(--color-gold-600), var(--color-gold-400)) border-box';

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
    card: {
      root: {
        background: 'var(--color-paper)',
        color: 'var(--color-ink)',
        borderRadius: '1.25rem',
        shadow: '0 6px 24px rgb(59 42 32 / 0.12)',
      },
      body: { padding: '1.5rem' },
    },
    skeleton: {
      root: {
        background: 'var(--color-line)',
        animationBackground: 'rgba(255, 255, 255, 0.45)',
      },
    },
    togglebutton: {
      // Pill "filter chips": sand when off, dark ink when on.
      root: {
        borderRadius: '999px',
        fontSize: '0.85rem',
        fontWeight: '400',
        background: 'var(--color-sand)',
        hoverBackground: 'var(--color-sand)',
        checkedBackground: 'var(--color-ink)',
        borderColor: 'transparent',
        checkedBorderColor: 'transparent',
        color: 'var(--color-ink)',
        hoverColor: 'var(--color-ink)',
        checkedColor: '#ffffff',
      },
      content: {
        borderRadius: '999px',
        checkedBackground: 'transparent',
        checkedShadow: 'none',
      },
    },
    tag: {
      secondary: {
        background: 'var(--color-sand)',
        color: 'var(--color-ink)',
      },
      success: {
        background: '#dcfce7',
        color: '#14532d',
      },
      danger: {
        background: '#fee2e2',
        color: '#7f1d1d',
      },
    },
    button: {
      link: {
        color: 'var(--color-gold-700)',
        hoverColor: 'var(--color-gold-600)',
        activeColor: 'var(--color-gold-600)',
      },
      // root: {
      //   borderRadius: '0.75rem',
      //   label: { fontWeight: '700' },
      //   primary: {
      //     // Gradient values work because PrimeNG uses these tokens as `background`.
      //     background: goldGradient,
      //     hoverBackground: goldGradient,
      //     activeBackground: goldGradient,
      //     borderColor: 'transparent',
      //     hoverBorderColor: 'transparent',
      //     activeBorderColor: 'transparent',
      //     // Dark ink text: white on gold fails contrast.
      //     color: 'var(--color-ink)',
      //     hoverColor: 'var(--color-ink)',
      //     activeColor: 'var(--color-ink)',
      //     focusRing: { color: 'var(--color-gold-500)', shadow: 'none' },
      //   },
      // },
    },
  },
});
