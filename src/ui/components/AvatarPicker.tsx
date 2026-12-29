import { Image, StyleSheet, View } from 'react-native';
import { AVATAR_INFO, AVATAR_PICS, type AvatarPic } from '@/domain/rewards/avatar';
import { useI18n } from '@/i18n';
import { AVATAR_ART } from '../theme/art';
import { Pressy } from './Pressy';
import { useTheme } from '../theme/theme';

/** The ten characters to choose from; the chosen one is ringed and a little bigger. */
export function AvatarPicker({ value, onPick, size = 64 }: { value: AvatarPic; onPick: (pic: AvatarPic) => void; size?: number }) {
  const t = useTheme();
  const { t: tr } = useI18n();
  return (
    <View style={styles.grid} accessibilityRole="radiogroup">
      {AVATAR_PICS.map((pic, i) => {
        const on = pic === value;
        return (
          <Pressy key={pic} onPress={() => onPick(pic)} accessibilityRole="radio" accessibilityState={{ selected: on }}
            accessibilityLabel={`${tr('avatar.pick', { n: i + 1 })} – ${tr(`avatar.kind.${AVATAR_INFO[pic].kind}`)}`}
            style={[styles.cell, { width: size + 12, height: size + 12, borderRadius: (size + 12) / 2, borderColor: on ? t.primary : 'transparent', backgroundColor: on ? t.brandSoft : 'transparent' }]}>
            <Image source={AVATAR_ART[pic]} style={{ width: size, height: size, opacity: on ? 1 : 0.85 }} />
          </Pressy>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, direction: 'ltr' },
  cell: { borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
});
