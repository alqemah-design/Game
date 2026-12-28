import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/Text';
import Animated, { FadeIn, ZoomIn, useAnimatedStyle, useSharedValue, withTiming, interpolate } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, Pattern, Rect, Stop } from 'react-native-svg';
import * as B from '@/domain/games/boardGames';
import { useI18n } from '@/i18n';
import { COLORS } from '@/domain/content/shapes';
import { play } from '@/audio/sfx';
import { speak } from '@/audio/speech';
import type { GameApi } from '../components/GameShell';
import { Pressy } from '../components/Pressy';
import { ShapeIcon } from '../components/ShapeIcon';
import { font, radius, raised, useTheme } from '../theme/theme';
import { DndArea, Draggable, DropZone, useZoneHover } from '../dnd/dnd';

const PAIR_COLORS = ['#F87171', '#60A5FA', '#34D399', '#FBBF24', '#A78BFA', '#F472B6', '#2DD4BF', '#FB923C'];

function Prompt({ children }: { children: string }) {
  const t = useTheme();
  const { dir } = useI18n();
  return <Text style={[font.body, { color: t.textMuted, textAlign: 'center', marginVertical: 8, writingDirection: dir }]}>{children}</Text>;
}

// ── Shape match: drag each shape onto its outline ────────────────────────
export function ShapeMatchGame({ api }: { api: GameApi }) {
  const { t: tr } = useI18n();
  const t = useTheme();
  const board = useMemo(() => B.shapeBoard(api.genLevel, api.rng), [api.roundKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const [selected, setSelected] = useState<string | null>(null);
  const [placed, setPlaced] = useState<string[]>([]);
  const [hadMistake, setHadMistake] = useState(false);
  const size = board.pieces.length <= 4 ? 76 : board.pieces.length <= 6 ? 64 : 54;
  const hintId = api.hint ? selected ?? board.pieces.find((p) => !placed.includes(p.id))?.id : null;

  const place = (id: string) => {
    if (placed.includes(id)) return;
    play('pop');
    const next = [...placed, id];
    setPlaced(next);
    setSelected(null);
    if (next.length === board.pieces.length) setTimeout(() => api.correct(hadMistake ? api.basePoints - 1 : undefined), 400);
  };
  const miss = () => { setHadMistake(true); api.wrong(); };
  /** A piece dropped on an outline: its own outline accepts it. */
  const drop = (piece: string, zone: string) => {
    const slot = zone.slice('slot:'.length);
    if (placed.includes(slot)) return false;
    if (slot === piece) return true;
    miss();
    return false;
  };
  // Screen readers: choose a piece, then its outline.
  const tapSlot = (id: string) => {
    if (!selected || placed.includes(id)) return;
    if (selected === id) place(id); else miss();
  };

  return (
    <DndArea>
      <View style={{ flex: 1, padding: 16 }}>
        <Prompt>{tr('boards.shapePrompt')}</Prompt>
        <View style={[styles.area, { backgroundColor: t.card }]}>
          {board.slots.map((p) => (
            <ShapeSlot key={p.id} id={p.id} hint={hintId === p.id} onPress={() => tapSlot(p.id)}
              label={`${tr('boards.shapeSlot')}: ${tr('shapeColor', { shape: tr(`shapes.${p.shape}`), color: tr(`colors.${p.color}`) })}`}>
              {placed.includes(p.id)
                ? <Animated.View entering={ZoomIn}><ShapeIcon shape={p.shape} color={COLORS[p.color].hex} size={size} /></Animated.View>
                : <ShapeIcon shape={p.shape} color={api.genLevel >= 9 ? COLORS[p.color].hex : t.textMuted} size={size} outline />}
            </ShapeSlot>
          ))}
        </View>
        <View style={[styles.area, { backgroundColor: 'transparent' }]}>
          {board.pieces.map((p) => !placed.includes(p.id) && (
            <Draggable key={p.id} id={p.id} onDrop={(z) => drop(p.id, z)} onPlaced={() => place(p.id)} onSelect={() => setSelected(p.id)}
              accessibilityLabel={tr('shapeColor', { shape: tr(`shapes.${p.shape}`), color: tr(`colors.${p.color}`) })}
              style={[styles.cell, { borderColor: selected === p.id ? t.primary : 'transparent', borderWidth: 4, borderRadius: radius.md }, hintId === p.id && { backgroundColor: t.hintBg }]}>
              <ShapeIcon shape={p.shape} color={COLORS[p.color].hex} size={size} />
            </Draggable>
          ))}
        </View>
      </View>
    </DndArea>
  );
}

function ShapeSlot({ id, hint, onPress, label, children }: { id: string; hint: boolean; onPress: () => void; label: string; children: React.ReactNode }) {
  const t = useTheme();
  const hover = useZoneHover(`slot:${id}`);
  return (
    <DropZone id={`slot:${id}`}>
      <Pressy sound={false} onPress={onPress} accessibilityLabel={label}
        style={[styles.cell, hint && { backgroundColor: t.hintBg }, hover && { backgroundColor: t.successBg, transform: [{ scale: 1.08 }] }]}>
        {children}
      </Pressy>
    </DropZone>
  );
}

function LetterFace({ l, active, matched, hinted, hover }: { l: string; active: boolean; matched: string[]; hinted: boolean; hover?: boolean }) {
  const t = useTheme();
  const done = matched.includes(l.toUpperCase());
  const color = PAIR_COLORS[matched.indexOf(l.toUpperCase()) % PAIR_COLORS.length];
  return (
    <View style={[styles.letter, raised(t, done ? color : hover ? t.successBg : hinted ? t.hintBg : t.card), (active || hover) && { borderColor: t.primary, borderWidth: 4, borderBottomWidth: 6 }]}>
      <Text style={{ fontSize: 40, fontWeight: '800', color: done ? '#FFF' : t.text }}>{l}</Text>
    </View>
  );
}

/** A small letter: the target capitals are dropped on. */
function SmallTarget({ l, matched, hinted, onPress }: { l: string; matched: string[]; hinted: boolean; onPress: () => void }) {
  const hover = useZoneHover(`small:${l}`);
  return (
    <DropZone id={`small:${l}`}>
      <Pressy sound={false} onPress={onPress} accessibilityLabel={l}>
        <LetterFace l={l} active={false} matched={matched} hinted={hinted} hover={hover} />
      </Pressy>
    </DropZone>
  );
}

// ── Capital ↔ small ─────────────────────────────────────────────────────
export function CapitalSmallGame({ api }: { api: GameApi }) {
  const { t: tr } = useI18n();
  const { capitals, smalls } = useMemo(() => B.capitalPairs(api.genLevel, api.rng), [api.roundKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const [sel, setSel] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);

  const match = (cap: string) => {
    play('pop'); speak(cap, 'en');
    const next = [...matched, cap];
    setMatched(next); setSel(null);
    if (next.length === capitals.length) setTimeout(() => api.correct(), 400);
  };
  const drop = (cap: string, zone: string) => {
    const small = zone.slice('small:'.length);
    if (matched.includes(small.toUpperCase())) return false;
    if (small.toUpperCase() === cap) return true;
    api.wrong();
    return false;
  };
  // Screen readers: choose a capital, then its small letter.
  const tapSmall = (s: string) => {
    if (!sel || matched.includes(s.toUpperCase())) return;
    if (s.toUpperCase() === sel) match(sel); else api.wrong();
  };
  // Hint: the first capital still open glows with its partner.
  const hintCap = api.hint ? capitals.find((c) => !matched.includes(c)) : undefined;

  return (
    <DndArea>
      <View style={{ flex: 1, padding: 16 }}>
        <Prompt>{tr('boards.casePrompt')}</Prompt>
        <View style={styles.columns}>
          {/* zIndex: a capital dragged across stays above the other column */}
          <View style={[styles.col, { zIndex: 2, elevation: 2 }]}>
            {capitals.map((c) => (
              <Draggable key={c} id={c} disabled={matched.includes(c)} accessibilityLabel={c}
                onDrop={(z) => drop(c, z)} onPlaced={() => match(c)} onSelect={() => !matched.includes(c) && setSel(c)}>
                <LetterFace l={c} active={sel === c} matched={matched} hinted={hintCap === c} />
              </Draggable>
            ))}
          </View>
          <View style={styles.col}>
            {smalls.map((s) => <SmallTarget key={s} l={s} matched={matched} hinted={!!hintCap && s.toUpperCase() === hintCap} onPress={() => tapSmall(s)} />)}
          </View>
        </View>
      </View>
    </DndArea>
  );
}

// ── Memory cards ─────────────────────────────────────────────────────────
/** Playing-card back: purple gradient, star lattice and a centre medallion. */
function CardBack({ size }: { size: number }) {
  return (
    <Svg width={size} height={size * 1.2} viewBox="0 0 100 120">
      <Defs>
        <LinearGradient id="cb-bg" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#A78BFA" /><Stop offset="1" stopColor="#5B21B6" /></LinearGradient>
        <Pattern id="cb-pat" patternUnits="userSpaceOnUse" width="16" height="16">
          <Path d="M8 2 L9.6 6.4 L14 8 L9.6 9.6 L8 14 L6.4 9.6 L2 8 L6.4 6.4 Z" fill="#FFFFFF" opacity={0.22} />
        </Pattern>
      </Defs>
      <Rect x="0" y="0" width="100" height="120" rx="12" fill="url(#cb-bg)" />
      <Rect x="0" y="0" width="100" height="120" rx="12" fill="url(#cb-pat)" />
      <Rect x="6" y="6" width="88" height="108" rx="9" fill="none" stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth="2.5" />
      <Circle cx="50" cy="60" r="20" fill="#FDE047" stroke="#FFFFFF" strokeWidth="3" />
      <Path d="M50 46 L53.5 55.5 L63 56 L55.5 62 L58 71 L50 66 L42 71 L44.5 62 L37 56 L46.5 55.5 Z" fill="#F59E0B" />
      <Path d="M10 20 Q30 8 52 10" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity={0.35} fill="none" />
    </Svg>
  );
}

function Card({ symbol, up, done, onPress, size }: { symbol: string; up: boolean; done: boolean; onPress: () => void; size: number }) {
  const { t: tr } = useI18n();
  const t = useTheme();
  const v = useSharedValue(0);
  useEffect(() => { v.set(withTiming(up || done ? 1 : 0, { duration: 250 })); }, [up, done, v]);
  const front = useAnimatedStyle(() => ({ transform: [{ perspective: 600 }, { rotateY: `${interpolate(v.value, [0, 1], [180, 360])}deg` }], opacity: v.value > 0.5 ? 1 : 0 }));
  const back = useAnimatedStyle(() => ({ transform: [{ perspective: 600 }, { rotateY: `${interpolate(v.value, [0, 1], [0, 180])}deg` }], opacity: v.value > 0.5 ? 0 : 1 }));
  return (
    <Pressy sound={false} onPress={onPress} style={{ width: size, height: size * 1.2 }} accessibilityLabel={up || done ? symbol : tr('boards.cardDown')}>
      <Animated.View style={[styles.card, styles.cardBack, back]}><CardBack size={size} /></Animated.View>
      <Animated.View style={[styles.card, raised(t, done ? t.successBg : t.card), front]}><Text style={{ fontSize: size * 0.5 }}>{symbol}</Text></Animated.View>
    </Pressy>
  );
}

export function MemoryGame({ api }: { api: GameApi }) {
  const { t: tr } = useI18n();
  const t = useTheme();
  const { cards, columns } = useMemo(() => B.memoryDeck(api.genLevel, api.rng), [api.roundKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [moves, setMoves] = useState(0);
  const [w, setW] = useState(0);
  const size = w ? Math.min(110, (w - (columns - 1) * 10) / columns) : 0;

  const flip = (i: number) => {
    if (busy || open.includes(i) || done.includes(cards[i].symbol)) return;
    play('flip');
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;
    setMoves((m) => m + 1);
    const [a, b] = next;
    if (cards[a].symbol === cards[b].symbol) {
      const d = [...done, cards[a].symbol];
      setBusy(true);
      setTimeout(() => { play('pop'); setDone(d); setOpen([]); setBusy(false); }, 300);
      if (d.length * 2 === cards.length) {
        // Points rise with level; fewer extra moves = more points.
        const extra = Math.max(0, moves + 1 - cards.length / 2);
        setTimeout(() => api.correct(Math.max(api.basePoints - extra, Math.ceil(api.basePoints / 2))), 700);
      }
    } else {
      setBusy(true);
      setTimeout(() => { setOpen([]); setBusy(false); }, 850);
    }
  };

  return (
    <View style={{ flex: 1, padding: 16 }} onLayout={(e) => setW(e.nativeEvent.layout.width - 32)}>
      <Prompt>{tr('boards.memoryPrompt', { moves })}</Prompt>
      {size > 0 && (
        <View style={[styles.memGrid, { gap: 10 }]}>
          {cards.map((c, i) => <Card key={c.id} symbol={c.symbol} size={size} up={open.includes(i)} done={done.includes(c.symbol)} onPress={() => flip(i)} />)}
        </View>
      )}
      {api.hint && <Text style={[font.small, { color: t.textMuted, textAlign: 'center' }]}>{tr('boards.memoryHint')}</Text>}
    </View>
  );
}

// ── Word builder ─────────────────────────────────────────────────────────
export function WordBuilderGame({ api }: { api: GameApi }) {
  const { lang } = useI18n();
  const t = useTheme();
  const { word, tiles } = useMemo(() => B.wordChallenge(api.genLevel, api.rng), [api.roundKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const [picked, setPicked] = useState<number[]>([]);
  const [error, setError] = useState(false);
  const built = picked.map((i) => tiles[i]).join('');

  useEffect(() => {
    const id = setTimeout(() => speak(word.word.toLowerCase(), 'en'), 300);
    return () => clearTimeout(id);
  }, [word]);

  /** Is tile i the right next letter? (Wrong ones count as a mistake.) */
  const fits = (i: number) => {
    if (picked.includes(i) || built.length >= word.word.length) return false;
    if (tiles[i] === word.word[built.length]) return true;
    setError(true); api.wrong();
    setTimeout(() => setError(false), 500);
    return false;
  };
  const add = (i: number) => {
    if (picked.includes(i)) return;
    play('pop');
    const next = [...picked, i];
    setPicked(next);
    const str = next.map((j) => tiles[j]).join('');
    if (str === word.word) { speak(word.word.toLowerCase(), 'en'); setTimeout(() => api.correct(), 700); }
  };
  const tap = (i: number) => { if (fits(i)) add(i); }; // screen readers
  const hintIndex = api.hint ? tiles.findIndex((l, i) => !picked.includes(i) && l === word.word[built.length]) : -1;

  return (
    <DndArea>
      <View style={{ flex: 1, padding: 16, alignItems: 'center' }}>
        <Pressy sound={false} onPress={() => speak(word.word.toLowerCase(), 'en')} style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 110 }}>{word.emoji}</Text>
          {lang === 'ar' && <Text style={[font.body, { color: t.textMuted }]}>{word.ar}</Text>}
        </Pressy>
        <WordSlots word={word.word} built={built} error={error} />
        <View style={styles.tiles}>
          {tiles.map((l, i) => (
            <Draggable key={i} id={`t${i}`} disabled={picked.includes(i)} accessibilityLabel={l}
              onDrop={() => fits(i)} onPlaced={() => add(i)} onSelect={() => tap(i)}
              style={[styles.tile, raised(t, i === hintIndex ? t.hintBg : t.cardAlt), { opacity: picked.includes(i) ? 0.25 : 1 }]}>
              <Text style={{ fontSize: 32, fontWeight: '800', color: t.text }}>{l}</Text>
            </Draggable>
          ))}
        </View>
        {picked.length > 0 && built !== word.word && <Pressy onPress={() => setPicked((p) => p.slice(0, -1))} style={[styles.undo, raised(t)]}><Text style={[font.body, { color: t.text }]}>⌫</Text></Pressy>}
      </View>
    </DndArea>
  );
}

/** The word's empty boxes: one drop target; a letter always goes into the next empty box. */
function WordSlots({ word, built, error }: { word: string; built: string; error: boolean }) {
  const t = useTheme();
  const hover = useZoneHover('word');
  return (
    <DropZone id="word">
      <View style={[styles.slots, { padding: 8, borderRadius: radius.md }, hover && { backgroundColor: t.hintBg }]}>
        {word.split('').map((_, i) => (
          <View key={i} style={[styles.slot, { borderColor: error && i === built.length ? '#F87171' : hover && i === built.length ? t.success : t.primary, backgroundColor: built[i] ? t.successBg : t.card }]}>
            <Text style={{ fontSize: 30, fontWeight: '800', color: t.text }}>{built[i] ?? ''}</Text>
          </View>
        ))}
      </View>
    </DropZone>
  );
}

// ── Sorting numbers ──────────────────────────────────────────────────────
export function SortingGame({ api }: { api: GameApi }) {
  const { t: tr } = useI18n();
  const t = useTheme();
  const nums = useMemo(() => B.sortingSet(api.genLevel, api.rng), [api.roundKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const sorted = useMemo(() => [...nums].sort((a, b) => a - b), [nums]);
  const [done, setDone] = useState<number[]>([]);
  const isNext = (n: number) => {
    if (done.includes(n)) return false;
    if (n === sorted[done.length]) return true;
    api.wrong();
    return false;
  };
  const add = (n: number) => {
    if (done.includes(n)) return;
    play('pop');
    const next = [...done, n];
    setDone(next);
    if (next.length === nums.length) setTimeout(() => api.correct(), 500);
  };
  const big = nums.length <= 5;
  return (
    <DndArea>
      <View style={{ flex: 1, padding: 16 }}>
        <Prompt>{tr('boards.sortPrompt')}</Prompt>
        <NumberLine done={done} total={nums.length} />
        <View style={styles.tiles}>
          {nums.map((n) => !done.includes(n) && (
            <Draggable key={n} id={`n${n}`} accessibilityLabel={`${n}`} onDrop={() => isNext(n)} onPlaced={() => add(n)} onSelect={() => { if (isNext(n)) add(n); }}
              style={[styles.numTile, raised(t, api.hint && n === sorted[done.length] ? t.hintBg : t.card), { width: big ? 96 : 76, height: big ? 96 : 76 }]}>
              <Text style={{ fontSize: big ? 36 : 28, fontWeight: '800', color: t.text }}>{n}</Text>
            </Draggable>
          ))}
        </View>
      </View>
    </DndArea>
  );
}

/** The line the numbers are dragged onto, smallest first. Empty places are drawn as dashed boxes. */
function NumberLine({ done, total }: { done: number[]; total: number }) {
  const t = useTheme();
  const { t: tr } = useI18n();
  const hover = useZoneHover('line');
  return (
    <DropZone id="line" accessibilityLabel={tr('dnd.dropHere')}>
      <View style={[styles.line, { borderColor: hover ? t.success : t.primary, backgroundColor: hover ? t.hintBg : t.card }]}>
        {Array.from({ length: total }, (_, i) => (
          done[i] !== undefined
            ? <Animated.View key={i} entering={ZoomIn} style={[styles.chip, { backgroundColor: t.successBg }]}><Text style={[font.h2, { color: t.text }]}>{done[i]}</Text></Animated.View>
            : <View key={i} style={[styles.chip, styles.chipEmpty, { borderColor: i === done.length && hover ? t.success : t.border }]} />
        ))}
      </View>
    </DropZone>
  );
}

export const styles = StyleSheet.create({
  area: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, borderRadius: radius.lg, padding: 12, marginVertical: 8 },
  cell: { padding: 6, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  columns: { flex: 1, flexDirection: 'row', justifyContent: 'space-around' },
  col: { justifyContent: 'space-evenly', gap: 10 },
  letter: { width: 84, height: 72, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 3 },
  memGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  cardBack: { overflow: 'hidden', backgroundColor: 'transparent' },
  card: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backfaceVisibility: 'hidden' },
  slots: { flexDirection: 'row', gap: 8, marginVertical: 20, justifyContent: 'center' },
  slot: { width: 50, height: 60, borderRadius: 12, borderBottomWidth: 4, alignItems: 'center', justifyContent: 'center' },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  tile: { width: 66, height: 66, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  undo: { marginTop: 20, paddingHorizontal: 24, paddingVertical: 10, borderRadius: radius.pill },
  chip: { minWidth: 48, height: 48, paddingHorizontal: 10, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  chipEmpty: { borderWidth: 3, borderStyle: 'dashed' },
  line: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', borderRadius: radius.lg, borderWidth: 3, borderStyle: 'dashed', padding: 10, marginVertical: 16, minHeight: 72, direction: 'ltr' },
  numTile: { borderRadius: radius.md, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
});
export { FadeIn };
