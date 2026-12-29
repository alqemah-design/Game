import { Image, StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { font, useTheme } from '../theme/theme';

/** Big screen title with its 3D picture, as in the kit's section headings. */
export function ScreenTitle({ art, children }: { art: number; children: string }) {
  const t = useTheme();
  return (
    <View style={styles.row} accessibilityRole="header">
      <Image source={art} style={styles.art} />
      <Text style={[font.title, { color: t.text }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  art: { width: 50, height: 50 },
});
