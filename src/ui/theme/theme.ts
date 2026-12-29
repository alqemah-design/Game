import { useColorScheme } from 'react-native';
import { useProgress } from '@/data/progressStore';

/** Colours of the Kids UI Kit: warm paper, deep ink, purple brand, gold highlights. */
const light = {
  bg: '#FFF9F0',
  card: '#FFFFFF',
  cardAlt: '#FFF1DC',
  text: '#292056',
  textMuted: '#685D88',
  primary: '#713CDA',
  primaryText: '#FFFFFF',
  /** Pale brand tint (selected tab, chosen character, small pills). */
  brandSoft: '#F0E4FF',
  /** Darker brand edge under purple buttons and cards. */
  brandEdge: '#4E27A2',
  gold: '#FFBD18',
  success: '#22C55E',
  successBg: '#DCFCE7',
  hint: '#F59E0B',
  hintBg: '#FEF3C7',
  soft: '#FDE2E2',
  border: '#F3E7D8',
  overlay: 'rgba(30,20,50,0.55)',
  shadow: '#000000',
  /** Darker lower edge that makes tiles look raised. */
  edge: '#EBDCCD',
};

const dark: typeof light = {
  bg: '#1B1B2F',
  card: '#262645',
  cardAlt: '#30305A',
  text: '#F4F1FF',
  textMuted: '#B4AED0',
  primary: '#A78BFA',
  primaryText: '#1B1B2F',
  brandSoft: '#3A2D63',
  brandEdge: '#5B3FB0',
  gold: '#FFC93C',
  success: '#4ADE80',
  successBg: '#14532D',
  hint: '#FBBF24',
  hintBg: '#4A3B12',
  soft: '#4C1D2B',
  border: '#3B3B66',
  overlay: 'rgba(0,0,0,0.65)',
  shadow: '#000000',
  edge: '#15152B',
};

export type Theme = typeof light;

export function useTheme(): Theme & { dark: boolean } {
  const system = useColorScheme();
  const pref = useProgress((s) => s.colorScheme);
  const isDark = pref === 'system' ? system === 'dark' : pref === 'dark';
  return { ...(isDark ? dark : light), dark: isDark };
}

export const radius = { sm: 12, md: 20, lg: 29, pill: 999 };
export const space = (n: number) => n * 4;
/** Minimum touch target – bigger than the 48dp guideline because users are small children. */
export const TOUCH = 64;
export const font = {
  title: { fontSize: 28, fontWeight: '800' as const },
  h2: { fontSize: 22, fontWeight: '800' as const },
  body: { fontSize: 18, fontWeight: '600' as const },
  small: { fontSize: 14, fontWeight: '600' as const },
};

/** A soft, toy-like raised tile: thin warm rim, darker bottom edge, gentle warm shadow. */
export function raised(t: Theme & { dark?: boolean }, bg: string = t.card, edge: string = t.edge) {
  return {
    backgroundColor: bg,
    borderWidth: 1,
    borderColor: t.dark ? 'rgba(255,255,255,0.08)' : t.border,
    borderBottomWidth: 5,
    borderBottomColor: edge,
    shadowColor: '#693913',
    shadowOpacity: t.dark ? 0 : 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  } as const;
}
