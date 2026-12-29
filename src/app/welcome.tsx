import { useEnter } from '@/ui/motion';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import { Text } from '@/ui/components/Text';
import { router } from 'expo-router';
import { goBack } from '@/ui/nav';
import Animated, { FadeInDown, BounceIn } from 'react-native-reanimated';
import { useProgress } from '@/data/progressStore';
import { DEFAULT_AVATAR } from '@/domain/rewards/avatar';
import { AvatarPicker } from '@/ui/components/AvatarPicker';
import { useI18n } from '@/i18n';
import { AvatarView } from '@/ui/components/AvatarView';
import { BigButton } from '@/ui/components/BigButton';
import { Screen } from '@/ui/components/Screen';
import { font, radius, raised, useTheme } from '@/ui/theme/theme';
import { Owl } from '@/ui/components/Owl';

/** First launch / new child. No e-mail, no password – just a name and a face. */
export default function Welcome() {
  const enter = useEnter();
  const { t: tr } = useI18n();
  const t = useTheme();
  const { width, height } = useWindowDimensions();
  const addProfile = useProgress((s) => s.addProfile);
  const hasProfiles = useProgress((s) => Object.keys(s.profiles).length > 0);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(DEFAULT_AVATAR);

  const start = () => {
    addProfile(name.trim() || tr('welcome.defaultName'), avatar);
    // From the parent area (add a child) unwind everything back to a clean Home; on first launch replace.
    if (router.canDismiss()) router.dismissTo('/');
    else router.replace('/');
  };

  // Fit the ten characters in two rows of five on any phone; scroll when the screen is short.
  const pick = Math.min(52, Math.floor((Math.min(width, 520) - 48) / 5) - 18);
  const compact = height < 760;

  return (
    <Screen edges={['top', 'bottom', 'left', 'right']} scenery="#86EFAC">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.root} keyboardShouldPersistTaps="handled">
        <Animated.View entering={BounceIn.duration(900)}><Owl size={compact ? 64 : 96} mood="wave" /></Animated.View>
        <Animated.Text entering={enter(FadeInDown.delay(200))} style={[font.title, { color: t.text }]}>{tr('app.name')}</Animated.Text>
        <Animated.View entering={enter(FadeInDown.delay(400))} style={{ alignItems: 'center' }}>
          <AvatarView avatar={avatar} size={compact ? 88 : 128} />
          <View style={{ marginTop: 10 }}><AvatarPicker value={avatar.pic} onPick={(pic) => setAvatar({ pic })} size={pick} /></View>
        </Animated.View>
        <Animated.View entering={enter(FadeInDown.delay(600))} style={{ alignSelf: 'stretch' }}>
          <Text style={[font.body, { color: t.textMuted, textAlign: 'center', marginBottom: 8 }]}>{tr('welcome.whatsYourName')}</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            maxLength={20}
            placeholder={tr('welcome.namePlaceholder')}
            placeholderTextColor={t.textMuted}
            style={[styles.input, raised(t), { color: t.text }]}
            returnKeyType="done"
            onSubmitEditing={start}
          />
          <BigButton label={tr('common.letsPlay')} icon="🚀" onPress={start} style={{ marginTop: 16 }} />
          {hasProfiles && <BigButton small label={tr('common.back')} color={t.card} textColor={t.text} onPress={goBack} style={{ marginTop: 10 }} />}
        </Animated.View>
      </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12, width: '100%', maxWidth: 560, alignSelf: 'center' },
  input: { fontFamily: 'BalooBhaijaan2_700Bold', borderWidth: 2, borderRadius: radius.pill, paddingHorizontal: 20, height: 60, fontSize: 22, textAlign: 'center' },
});
