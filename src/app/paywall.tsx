import { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { GAMES } from '@/domain/games/catalog';
import type { Plan } from '@/domain/monetization';
import { useMonetization } from '@/data/monetizationStore';
import { hasParentPass } from '@/data/parentGate';
import { buy, legalLinks, loadPrices, purchaseMode, restore, useStorePrices } from '@/data/purchases';
import { play } from '@/audio/sfx';
import { useI18n } from '@/i18n';
import { BigButton } from '@/ui/components/BigButton';
import { Confetti } from '@/ui/components/Confetti';
import { Owl } from '@/ui/components/Owl';
import { ParentalGate } from '@/ui/components/ParentalGate';
import { Pressy } from '@/ui/components/Pressy';
import { Screen } from '@/ui/components/Screen';
import { Text } from '@/ui/components/Text';
import { goBack } from '@/ui/nav';
import { font, radius, raised, useTheme } from '@/ui/theme/theme';

/** Subscription offer for parents. Reachable only through the parental gate (also from a link). */
export default function Paywall() {
  const t = useTheme();
  const { t: tr, lang } = useI18n();
  const plans = useMonetization((s) => s.config.plans);
  const subscribed = useMonetization((s) => s.subscription.active);
  const [unlocked, setUnlocked] = useState(hasParentPass);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [selected, setSelected] = useState<string | undefined>(plans.find((p) => p.highlight)?.id ?? plans[0]?.id);
  const prices = useStorePrices((s) => s.prices);
  const store = purchaseMode() === 'store';
  useEffect(() => { if (unlocked) void loadPrices(); }, [unlocked]);

  if (!unlocked) {
    return <Screen><ParentalGate visible onPass={() => setUnlocked(true)} onCancel={goBack} /></Screen>;
  }

  const purchase = async (plan: Plan) => {
    setBusy(plan.id); setMsg(null);
    const r = await buy(plan);
    setBusy(null);
    if (r === 'purchased') { play('levelUp'); setDone(true); setMsg(tr('premium.thanks')); setTimeout(goBack, 1800); }
    else if (r === 'pending') setMsg(tr('premium.pending'));
    else if (r === 'failed') setMsg(tr('premium.failed'));
    else if (r === 'unavailable') setMsg(tr('premium.unavailable'));
  };
  const doRestore = async () => {
    const ok = await restore();
    setMsg(tr(ok ? 'premium.restored' : 'premium.nothingToRestore'));
  };
  const plan = plans.find((p) => p.id === selected);

  return (
    <Screen edges={['top', 'bottom', 'left', 'right']} scenery="#FDE68A">
      {done && <Confetti />}
      <ScrollView contentContainerStyle={styles.body}>
        <Owl size={110} mood="wave" />
        <Text style={[font.title, { color: t.text, textAlign: 'center' }]}>{tr('premium.paywallTitle')}</Text>
        <Text style={[font.body, { color: t.textMuted, textAlign: 'center' }]}>{tr('premium.paywallBody')}</Text>
        <View style={[styles.perks, raised(t)]}>
          {(['premium.perk1', 'premium.perk2', 'premium.perk3', 'premium.perk4'] as const).map((k) => (
            <Text key={k} style={[font.body, { color: t.text }]}>{tr(k, { count: GAMES.length })}</Text>
          ))}
        </View>

        {subscribed ? (
          <Text style={[font.h2, { color: t.success }]}>{tr('premium.active')}</Text>
        ) : plans.length === 0 ? (
          <Text style={[font.body, { color: t.textMuted }]}>{tr('premium.noPlans')}</Text>
        ) : (
          <>
            {plans.map((p) => {
              const on = p.id === selected;
              return (
                <Pressy key={p.id} onPress={() => setSelected(p.id)} accessibilityRole="radio" accessibilityState={{ selected: on }}
                  style={[styles.plan, raised(t, on ? t.successBg : t.card, on ? t.success : t.edge), on && { borderColor: t.success, borderWidth: 3 }]}>
                  <Text style={[font.h2, { color: t.text }]}>{p.label[lang]}</Text>
                  <Text style={[font.body, { color: t.textMuted }]}>{prices[p.productId] ?? p.priceLabel[lang]}</Text>
                </Pressy>
              );
            })}
            {plan && (
              <BigButton label={busy ? '…' : tr('premium.subscribe')} icon="⭐" color={t.success}
                onPress={() => !busy && purchase(plan)} style={{ alignSelf: 'stretch', marginTop: 4 }} />
            )}
          </>
        )}

        {plans.length > 0 && !subscribed && (
          <Text style={[font.small, { color: t.textMuted, textAlign: 'center', lineHeight: 20 }]}>{tr('premium.autoRenew')}</Text>
        )}
        <View style={styles.links}>
          <Text accessibilityRole="link" onPress={() => { void Linking.openURL(legalLinks().terms); }} style={[font.small, styles.link, { color: t.text }]}>{tr('premium.terms')}</Text>
          <Text accessibilityRole="link" onPress={() => { void Linking.openURL(legalLinks().privacy); }} style={[font.small, styles.link, { color: t.text }]}>{tr('premium.privacy')}</Text>
        </View>
        {msg && <Text style={[font.body, { color: t.text, textAlign: 'center' }]}>{msg}</Text>}
        <BigButton small label={tr('premium.restore')} color={t.card} textColor={t.text} onPress={doRestore} style={{ alignSelf: 'stretch' }} />
        <BigButton small label={tr('common.back')} color={t.cardAlt} textColor={t.text} onPress={goBack} style={{ alignSelf: 'stretch' }} />
        {!store && <Text style={[font.small, { color: t.hint, textAlign: 'center' }]}>{tr('premium.testNotice')}</Text>}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, gap: 12, alignItems: 'center' },
  perks: { alignSelf: 'stretch', borderRadius: radius.lg, padding: 16, gap: 6 },
  plan: { alignSelf: 'stretch', borderRadius: radius.lg, padding: 16, alignItems: 'center' },
  links: { flexDirection: 'row', gap: 20, justifyContent: 'center' },
  link: { textDecorationLine: 'underline', paddingVertical: 8, paddingHorizontal: 4 },
});
