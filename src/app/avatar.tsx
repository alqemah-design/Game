import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/Text';
import { goBack } from '@/ui/nav';
import { useI18n } from '@/i18n';
import { useActiveProfile, useProgress } from '@/data/progressStore';
import { AvatarPicker } from '@/ui/components/AvatarPicker';
import { AvatarView } from '@/ui/components/AvatarView';
import { BigButton } from '@/ui/components/BigButton';
import { Screen } from '@/ui/components/Screen';
import { font, useTheme } from '@/ui/theme/theme';

/** Choose one of the ten characters. */
export default function AvatarEditor() {
  const { t: tr } = useI18n();
  const t = useTheme();
  const p = useActiveProfile();
  const setAvatar = useProgress((s) => s.setAvatar);
  const [a, setA] = useState(p?.avatar);
  if (!p || !a) return null;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.root}>
        <Text style={[font.title, { color: t.text, textAlign: 'center' }]}>{tr('avatar.title')}</Text>
        <View style={{ alignItems: 'center', marginVertical: 12 }}><AvatarView avatar={a} size={170} /></View>
        <AvatarPicker value={a.pic} onPick={(pic) => setA({ pic })} size={62} />
        <BigButton label={tr('common.save')} icon="✅" color={t.success} onPress={() => { setAvatar(a); goBack(); }} style={{ marginTop: 24 }} />
        <BigButton small label={tr('common.cancel')} color={t.card} textColor={t.text} onPress={goBack} style={{ marginTop: 10 }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({ root: { padding: 16, paddingTop: 24, maxWidth: 520, width: '100%', alignSelf: 'center' } });
