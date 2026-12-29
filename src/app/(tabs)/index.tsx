import { useEnter } from '@/ui/motion';
import { useCallback, useState } from 'react';
import { Image, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from '@/ui/components/Text';
import { router, useFocusEffect } from 'expo-router';
import { TimeUp } from '@/ui/components/TimeUp';
import { LockedModal } from '@/ui/components/Locked';
import { useAccess } from '@/ui/useAccess';
import { useI18n, type TKey } from '@/i18n';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { GAMES, GAME_BY_ID, type AgeBand, type GameMeta } from '@/domain/games/catalog';
import { dayKey, gameOfTheDay, minutesLeftToday } from '@/domain/progress';
import type { GameId } from '@/domain/types';
import { STICKERS, earnedStickers, nextSticker, unlockedDecorations } from '@/domain/rewards/rewards';
import { useActiveProfile } from '@/data/progressStore';
import { issueParentPass } from '@/data/parentGate';
import { useArabicVoice } from '@/audio/speech';
import { AvatarView } from '@/ui/components/AvatarView';
import { ParentalGate } from '@/ui/components/ParentalGate';
import { Pressy } from '@/ui/components/Pressy';
import { Screen } from '@/ui/components/Screen';
import { radius, raised, useTheme } from '@/ui/theme/theme';
import { Gradient } from '@/ui/components/Gradient';
import { GAME_ART, GAME_TONE, TONES, UI_ART } from '@/ui/theme/art';

const AGE_BANDS: AgeBand[] = ['3-5', '5-7', '7-9'];
const AGE_ART: Record<AgeBand, number> = { '3-5': UI_ART.little, '5-7': UI_ART.books, '7-9': UI_ART.rocket };
const DECOR: Record<string, string> = { balloon: '🎈', rainbow: '🌈', trophy: '🏆', medal: '🏅', star: '🌟' };

const greetingKey = (hour: number) => (hour < 12 ? 'home.morning' : hour < 18 ? 'home.hello' : 'home.evening') as TKey;

const openGame = (id: GameId) => router.push(id === 'coloring' ? '/art' : { pathname: '/game/[id]', params: { id } });

/** The play triangle used on the kit's buttons (a media symbol: it points right in both languages). */
function PlayMark({ color, size = 9 }: { color: string; size?: number }) {
  return <View style={{ width: 0, height: 0, borderTopWidth: size * 0.8, borderBottomWidth: size * 0.8, borderLeftWidth: size * 1.2, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: color }} />;
}

/** Game of the day: the big purple card with its 3D picture. */
function DailyCard({ game, onPress }: { game: GameMeta; onPress: () => void }) {
  const { t: tr } = useI18n();
  const title = tr(`games.${game.id}.title`);
  return (
    <Pressy onPress={onPress} accessibilityLabel={`${tr('home.gameOfDay')}: ${title}. ${tr('home.doublePoints')}`} style={styles.promo}>
      <Gradient from="#8459EF" to="#6332C9" />
      <View pointerEvents="none" style={styles.promoGlow} />
      <Image source={UI_ART.star} style={[styles.spark, { top: 14, start: '46%' }]} />
      <Image source={UI_ART.star} style={[styles.spark, { width: 16, height: 16, top: 12, end: 14 }]} />
      <View style={styles.promoText}>
        <View style={styles.goldChip}><Text style={styles.goldChipText}>{tr('home.gameOfDay')}</Text></View>
        <Text style={styles.promoTitle} numberOfLines={1} adjustsFontSizeToFit>{title}</Text>
        <Text style={styles.promoSub}>✦ {tr('home.doublePoints')} ✦</Text>
        <View style={styles.goldButton}>
          <PlayMark color="#292056" />
          <Text style={styles.goldButtonText}>{tr('home.playNow')}</Text>
        </View>
      </View>
      <Image source={GAME_ART[game.id]} style={styles.promoArt} resizeMode="contain" />
    </Pressy>
  );
}

/** Continue the last game. */
function ResumeCard({ game, level, onPress }: { game: GameMeta; level: number; onPress: () => void }) {
  const { t: tr } = useI18n();
  const t = useTheme();
  const title = tr(`games.${game.id}.title`);
  return (
    <Pressy onPress={onPress} accessibilityLabel={`${tr('home.continue')}: ${title}`} style={[styles.box, raised(t), styles.resume]}>
      <Image source={GAME_ART[game.id]} style={styles.boxArt} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.boxTitle, { color: t.text }]} numberOfLines={1}>{title}</Text>
        <Text style={[styles.boxSub, { color: t.textMuted }]}>{tr('common.level', { level })}</Text>
      </View>
      <View style={[styles.purpleButton, { backgroundColor: '#713CDA', borderBottomColor: '#4E27A2' }]}>
        <PlayMark color="#FFF" size={7} />
        <Text style={styles.purpleButtonText}>{tr('home.continue')}</Text>
      </View>
    </Pressy>
  );
}

/** Section title: picture, name, age pill and a dotted line. */
function AgeHeading({ band }: { band: AgeBand }) {
  const { t: tr } = useI18n();
  const t = useTheme();
  return (
    <View style={styles.age} accessibilityRole="header">
      <Image source={AGE_ART[band]} style={{ width: 48, height: 48 }} />
      <Text style={[styles.ageTitle, { color: t.text }]}>{tr(`home.age.${band}`)}</Text>
      <View style={[styles.agePill, { backgroundColor: t.brandSoft }]}><Text style={[styles.agePillText, { color: t.primary }]}>{tr(`home.ageYears.${band}`)}</Text></View>
      <View style={[styles.dots, { borderColor: t.border }]} />
    </View>
  );
}

function GameCard({ game, level, locked, onPress }: { game: GameMeta; level: number; locked: boolean; onPress: () => void }) {
  const { t: tr } = useI18n();
  const tone = TONES[GAME_TONE[game.id]];
  const title = tr(`games.${game.id}.title`);
  return (
    <Pressy onPress={onPress}
      accessibilityLabel={locked ? tr('premium.lockedLabel', { title }) : tr('home.cardLabel', { title, level })}
      style={[styles.card, { backgroundColor: tone.shade, borderBottomColor: tone.edge }, locked && styles.lockedCard]}>
      <Gradient from={tone.light} to={tone.shade} />
      <View pointerEvents="none" style={styles.cardShine} />
      <Image source={GAME_ART[game.id]} style={styles.cardArt} resizeMode="contain" />
      <Text style={styles.cardTitle} numberOfLines={2}>{title}</Text>
      <Text style={styles.cardSub} numberOfLines={1}>{tr(`games.${game.id}.subtitle`)}</Text>
      {game.id !== 'coloring' && !locked && <View style={styles.levelPill}><Text style={styles.levelText}>{tr('common.level', { level })}</Text></View>}
      {locked && <View style={styles.lockBadge}><Text style={{ fontSize: 20 }}>{tr('premium.badge')}</Text></View>}
    </Pressy>
  );
}

export default function Home() {
  const enter = useEnter();
  const { t: tr } = useI18n();
  const t = useTheme();
  const p = useActiveProfile()!;
  const [gate, setGate] = useState(false);
  const hasArabic = useArabicVoice();
  const { width } = useWindowDimensions();
  const cols = width >= 900 ? 4 : width >= 600 ? 3 : 2;
  const stickers = earnedStickers(p.points);
  const next = nextSticker(p.points);
  const prevThreshold = stickers.at(-1)?.points ?? 0;
  const pct = next ? (p.points - prevThreshold) / (next.points - prevThreshold) : 1;
  const decorations = unlockedDecorations(p.achievements);
  const [now, setNow] = useState(() => Date.now());
  // Re-read the clock each time Home comes back into view (daily limit, game of the day).
  useFocusEffect(useCallback(() => { setNow(Date.now()); }, []));
  const timeUp = minutesLeftToday(p, now) <= 0;
  const { isLocked, allowed } = useAccess();
  const [lockedOpen, setLockedOpen] = useState(false);
  const open = (id: GameId) => (isLocked(id) ? setLockedOpen(true) : openGame(id));
  const today = GAME_BY_ID[gameOfTheDay(dayKey(now), p.id, allowed)];
  const last = GAMES.filter((g) => (p.games[g.id]?.lastPlayedAt ?? 0) > 0 && g.id !== today.id && !isLocked(g.id))
    .sort((a, b) => (p.games[b.id]?.lastPlayedAt ?? 0) - (p.games[a.id]?.lastPlayedAt ?? 0))[0];

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.header}>
          <Pressy onPress={() => router.push('/avatar')} accessibilityLabel={tr('home.editAvatar')}>
            <AvatarView avatar={p.avatar} size={66} />
          </Pressy>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greeting, { color: t.text }]}>{tr(greetingKey(new Date(now).getHours()))}</Text>
            <Text style={[styles.name, { color: t.text }]} numberOfLines={1}>{p.name} {decorations.map((d) => DECOR[d]).join('')}</Text>
          </View>
          <View style={[styles.totals, raised(t)]} accessible accessibilityLabel={`⭐ ${p.stars}  💎 ${p.points}`}>
            <Image source={UI_ART.star} style={styles.chipIcon} />
            <Text style={[styles.chipText, { color: t.text }]}>{p.stars}</Text>
            <View style={[styles.totalsBar, { backgroundColor: t.border }]} />
            <Image source={UI_ART.diamond} style={styles.chipIcon} />
            <Text style={[styles.chipText, { color: t.text }]}>{p.points}</Text>
          </View>
          <Pressy onPress={() => setGate(true)} accessibilityLabel={tr('home.parentSettings')} style={[styles.gear, raised(t)]}>
            <Image source={UI_ART.settings} style={{ width: 26, height: 26 }} />
            {hasArabic === false && <View style={styles.alertDot} accessible accessibilityLabel={tr('home.parentAlert')} />}
          </Pressy>
        </View>

        <DailyCard game={today} onPress={() => open(today.id)} />
        {last && <ResumeCard game={last} level={p.games[last.id]?.level ?? 1} onPress={() => open(last.id)} />}

        <Pressy onPress={() => router.push('/rewards')} style={[styles.box, raised(t), styles.stickers]} accessibilityLabel={tr('home.stickersAndAchievements')}>
          <View style={{ flex: 1 }}>
            <View style={styles.stickersTop}>
              <Text style={[styles.boxTitle, { color: t.text }]}>{tr('home.myStickers')} <Text style={[styles.boxSub, { color: t.textMuted }]}>{tr('home.stickerCount', { count: stickers.length, total: STICKERS.length })}</Text></Text>
              {next && (
                <View style={styles.nextRow}>
                  <Image source={UI_ART.star} style={{ width: 18, height: 18 }} />
                  <Text style={[styles.boxSub, { color: t.textMuted }]}>{tr('home.nextSticker', { points: next.points })}</Text>
                </View>
              )}
            </View>
            <View style={styles.meter}>
              <View style={[styles.meterFill, { width: `${Math.max(4, Math.round(pct * 100))}%` }]}><Gradient from="#FFCE32" to="#FF9800" vertical /></View>
            </View>
          </View>
          <Image source={UI_ART.sticker} style={styles.boxArt} />
        </Pressy>

        {AGE_BANDS.map((band, bi) => (
          <View key={band}>
            <AgeHeading band={band} />
            <View style={[styles.grid, { marginHorizontal: -GAP / 2 }]}>
              {GAMES.filter((g) => g.ages === band).map((g, i) => (
                <Animated.View key={g.id} entering={enter(FadeInUp.delay(bi * 120 + i * 50))} style={{ width: `${100 / cols}%`, paddingHorizontal: GAP / 2, paddingBottom: 16 }}>
                  <GameCard game={g} level={p.games[g.id]?.level ?? 1} locked={isLocked(g.id)} onPress={() => open(g.id)} />
                </Animated.View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
      <LockedModal visible={lockedOpen} onClose={() => setLockedOpen(false)} />
      {timeUp && <TimeUp />}
      <ParentalGate visible={gate} onCancel={() => setGate(false)} onPass={() => { setGate(false); issueParentPass(); router.push('/settings'); }} />
    </Screen>
  );
}

const GAP = 13;
const INK = '#292056';

const styles = StyleSheet.create({
  page: { paddingHorizontal: 15, paddingTop: 12, paddingBottom: 28, maxWidth: 900, width: '100%', alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  greeting: { fontSize: 15, fontWeight: '700', alignSelf: 'flex-start' },
  name: { fontSize: 26, fontWeight: '800', lineHeight: 34, alignSelf: 'flex-start' },
  totals: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 44, borderRadius: radius.pill, paddingHorizontal: 10, direction: 'ltr' },
  totalsBar: { width: 1, height: 22, marginHorizontal: 4 },
  chipIcon: { width: 24, height: 24 },
  chipText: { fontSize: 17, fontWeight: '800' },
  gear: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  alertDot: { position: 'absolute', top: 0, end: 0, width: 14, height: 14, borderRadius: 7, backgroundColor: '#EF4444', borderWidth: 2, borderColor: '#FFF' },

  promo: {
    minHeight: 168, paddingVertical: 14, backgroundColor: '#7347DF', borderRadius: 34, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18,
    borderBottomWidth: 5, borderBottomColor: '#4E27A2',
    shadowColor: '#693913', shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 8 }, elevation: 4,
  },
  promoGlow: { position: 'absolute', width: 220, height: 160, borderRadius: 110, backgroundColor: 'rgba(164,135,255,0.45)', top: -70, end: -60 },
  promoText: { flex: 1, alignItems: 'flex-start', gap: 2 },
  promoArt: { width: '38%', aspectRatio: 1, maxHeight: 150 },
  spark: { position: 'absolute', width: 22, height: 22 },
  goldChip: { marginBottom: 2, backgroundColor: '#FFD94A', borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 2, borderBottomWidth: 2, borderBottomColor: '#DD8905' },
  goldChipText: { color: INK, fontSize: 14, fontWeight: '800' },
  promoTitle: { color: '#FFF', fontSize: 28, lineHeight: 40, fontWeight: '800', textShadowColor: 'rgba(58,24,152,0.35)', textShadowOffset: { width: 0, height: 3 }, textShadowRadius: 0 },
  promoSub: { color: '#FFF8DE', fontSize: 15, fontWeight: '700', marginBottom: 6 },
  goldButton: {
    flexDirection: 'row', alignItems: 'center', gap: 9, alignSelf: 'stretch', justifyContent: 'center', minHeight: 42, borderRadius: radius.pill,
    backgroundColor: '#FFC82E', borderBottomWidth: 3, borderBottomColor: '#DD8905',
  },
  goldButtonText: { color: INK, fontSize: 18, fontWeight: '800' },

  box: { borderRadius: 25, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10, minHeight: 74 },
  resume: { marginTop: 16 },
  stickers: { marginTop: 13 },
  boxArt: { width: 56, height: 56 },
  boxTitle: { fontSize: 19, fontWeight: '800' },
  boxSub: { fontSize: 14, fontWeight: '700' },
  purpleButton: { flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: radius.pill, paddingHorizontal: 14, minHeight: 40, borderBottomWidth: 3 },
  purpleButtonText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  stickersTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
  nextRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  meter: { height: 12, borderRadius: 6, backgroundColor: '#FCDFB8', marginTop: 8, overflow: 'hidden' },
  meterFill: { height: '100%', borderRadius: 6, overflow: 'hidden', backgroundColor: '#FFB31A' },

  age: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 20, marginBottom: 12 },
  ageTitle: { fontSize: 24, fontWeight: '800' },
  agePill: { borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 2 },
  agePillText: { fontSize: 14, fontWeight: '800' },
  dots: { flex: 1, borderBottomWidth: 3, borderStyle: 'dotted', marginStart: 4 },

  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  card: {
    minHeight: 172, borderRadius: radius.lg, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', paddingTop: 10, paddingBottom: 12, paddingHorizontal: 6,
    borderBottomWidth: 5,
    shadowColor: '#734F3A', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 8 }, elevation: 3,
  },
  cardShine: { position: 'absolute', top: 0, left: 0, right: 0, height: 3, backgroundColor: 'rgba(255,255,255,0.7)' },
  cardArt: { width: '80%', height: 88 },
  cardTitle: { fontSize: 18, lineHeight: 26, fontWeight: '800', color: INK, textAlign: 'center', marginTop: 4 },
  cardSub: { fontSize: 13, fontWeight: '600', color: '#514469', textAlign: 'center' },
  levelPill: { backgroundColor: 'rgba(255,255,255,0.65)', borderRadius: radius.pill, paddingHorizontal: 13, paddingVertical: 1, marginTop: 5 },
  levelText: { fontSize: 13, fontWeight: '800', color: '#524671' },
  lockedCard: { opacity: 0.65 },
  lockBadge: { position: 'absolute', top: 10, end: 10, width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' },
});
