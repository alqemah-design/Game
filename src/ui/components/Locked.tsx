import { useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { issueParentPass } from '@/data/parentGate';
import { useI18n } from '@/i18n';
import { BigButton } from './BigButton';
import { Owl } from './Owl';
import { ParentalGate } from './ParentalGate';
import { Text } from './Text';
import { font, radius, useTheme } from '../theme/theme';

/**
 * What a child sees on a locked game: a kind message, never a price or a buy button.
 * The subscription offer opens only after the parental gate (required by both stores).
 */
function LockedContent({ onLater, beforePaywall }: { onLater: () => void; beforePaywall?: () => void }) {
  const t = useTheme();
  const { t: tr } = useI18n();
  const [gate, setGate] = useState(false);
  return (
    <View style={[styles.card, { backgroundColor: t.card }]}>
      <Owl size={110} mood="think" />
      <Text style={[font.h2, { color: t.text, textAlign: 'center', marginTop: 6 }]}>{tr('premium.lockedTitle')}</Text>
      <Text style={[font.body, { color: t.textMuted, textAlign: 'center', marginTop: 6 }]}>{tr('premium.lockedKid')}</Text>
      <BigButton label={tr('premium.forParents')} onPress={() => setGate(true)} style={{ alignSelf: 'stretch', marginTop: 16 }} />
      <BigButton small label={tr('premium.later')} color={t.cardAlt} textColor={t.text} onPress={onLater} style={{ alignSelf: 'stretch', marginTop: 10 }} />
      <ParentalGate visible={gate} onCancel={() => setGate(false)} onPass={() => {
        setGate(false);
        // A popup would stay on top of the next screen: close it before opening the paywall.
        beforePaywall?.();
        issueParentPass();
        router.push('/paywall');
      }} />
    </View>
  );
}

export function LockedModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: t.overlay }]}>
        <Animated.View entering={ZoomIn} style={{ width: '100%', maxWidth: 420 }}>
          <LockedContent onLater={onClose} beforePaywall={onClose} />
        </Animated.View>
      </View>
    </Modal>
  );
}

/** Full-screen version for a locked game opened directly (e.g. a link or an old shortcut). */
export function LockedScreen({ onLater }: { onLater: () => void }) {
  return (
    <View style={styles.full}>
      <View style={{ width: '100%', maxWidth: 420 }}><LockedContent onLater={onLater} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { borderRadius: radius.lg, padding: 20, alignItems: 'center' },
  full: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
});
