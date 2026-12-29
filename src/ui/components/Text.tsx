import { StyleSheet, Text as RNText, type TextProps } from 'react-native';

/**
 * App-wide text in Baloo Bhaijaan 2, a rounded, child-friendly Arabic + Latin typeface (SIL Open Font
 * License) that keeps letter shapes identical on every device. Android needs one family per weight,
 * so the weight picks the file.
 */
const FAMILY: Record<string, string> = {
  '100': 'BalooBhaijaan2_400Regular', '200': 'BalooBhaijaan2_400Regular', '300': 'BalooBhaijaan2_400Regular',
  '400': 'BalooBhaijaan2_400Regular', normal: 'BalooBhaijaan2_400Regular',
  '500': 'BalooBhaijaan2_500Medium', '600': 'BalooBhaijaan2_600SemiBold', '700': 'BalooBhaijaan2_700Bold', bold: 'BalooBhaijaan2_700Bold',
  '800': 'BalooBhaijaan2_800ExtraBold', '900': 'BalooBhaijaan2_800ExtraBold',
};

export const fontFor = (weight?: string | number) => FAMILY[String(weight ?? '400')] ?? FAMILY['400'];

/** Respect the system text size, but cap it so big tiles and buttons keep their shape. */
const MAX_FONT_SCALE = 1.3;

export function Text({ style, maxFontSizeMultiplier = MAX_FONT_SCALE, ...rest }: TextProps) {
  const flat = StyleSheet.flatten(style) ?? {};
  return <RNText {...rest} maxFontSizeMultiplier={maxFontSizeMultiplier} style={[style, { fontFamily: fontFor(flat.fontWeight), fontWeight: 'normal' }]} />;
}
