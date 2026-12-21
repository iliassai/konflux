import { DarkTheme, DefaultTheme, type Theme } from 'expo-router/react-navigation';
import { useCSSVariable } from 'uniwind';

const NORD_THEME_VARIABLES = [
  '--color-background',
  '--color-surface',
  '--color-foreground',
  '--color-primary',
  '--color-primary-foreground',
  '--color-accent-soft',
  '--color-positive',
  '--color-negative',
  '--color-text-secondary',
  '--color-text-muted',
  '--color-neutral',
  '--color-border',
];

export type NordThemeColors = {
  background: string;
  surface: string;
  foreground: string;
  primary: string;
  primaryForeground: string;
  accentSoft: string;
  positive: string;
  negative: string;
  secondary: string;
  muted: string;
  neutral: string;
  border: string;
};

/** Read the active Nord palette from Uniwind's CSS tokens. */
export function useThemeColors(): NordThemeColors {
  const [
    background,
    surface,
    foreground,
    primary,
    primaryForeground,
    accentSoft,
    positive,
    negative,
    secondary,
    muted,
    neutral,
    border,
  ] = useCSSVariable(NORD_THEME_VARIABLES) as [
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
  ];

  return {
    background,
    surface,
    foreground,
    primary,
    primaryForeground,
    accentSoft,
    positive,
    negative,
    secondary,
    muted,
    neutral,
    border,
  };
}

export function createNavigationTheme(theme: string | undefined, colors: NordThemeColors): Theme {
  const baseTheme = theme === 'dark' ? DarkTheme : DefaultTheme;

  return {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      background: colors.background,
      border: colors.border,
      card: colors.surface,
      notification: colors.negative,
      primary: colors.primary,
      text: colors.foreground,
    },
  };
}
