import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, View, type HostInstance, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { GestureDetector, useExclusiveGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import { play } from '@/audio/sfx';

/**
 * Drag and drop for the games: pick something up with a finger and drop it on a target.
 *
 *  <DndArea>                       one per board
 *    <DropZone id="answer">…        targets (measured in window coordinates when a drag starts)
 *    <Draggable onDrop={(zone) => …} onPlaced={…}>…   things to move
 *
 * onDrop decides synchronously (true = accepted). Accepted items glide into the target, then
 * onPlaced runs; refused items spring back home with a little shake.
 * A plain tap does not answer: the item hops to show it can be dragged. Screen readers activate
 * an item with onSelect instead, since dragging is not possible there.
 */

type Box = { x: number; y: number; w: number; h: number };
type Zone = { view: HostInstance | null; box: Box | null };

type Ctx = {
  zones: Map<string, Zone>;
  hover: string | null;
  setHover: (id: string | null) => void;
  dragging: string | null;
  setDragging: (id: string | null) => void;
};
const DndCtx = createContext<Ctx | null>(null);

/** Lets a parent scroll view stop scrolling while a finger drags something. */
export const ScrollLockCtx = createContext<(locked: boolean) => void>(() => {});

export function DndArea({ children }: { children: ReactNode }) {
  const [zones] = useState(() => new Map<string, Zone>()); // mutable registry, stable identity
  const [hover, setHover] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const value = useMemo(() => ({ zones, hover, setHover, dragging, setDragging }), [zones, hover, dragging]);
  return <DndCtx.Provider value={value}>{children}</DndCtx.Provider>;
}

function useDnd(): Ctx {
  const c = useContext(DndCtx);
  if (!c) throw new Error('Draggable / DropZone must be inside <DndArea>');
  return c;
}

/** True while something is being dragged over this zone (for highlighting). */
export function useZoneHover(id: string) {
  return useDnd().hover === id;
}

/** True while this item is being dragged (lets a wrapper lift itself above its siblings). */
export function useIsDraggingItem(id: string) {
  return useContext(DndCtx)?.dragging === id;
}

/** True while any item of this board is being dragged. */
export function useIsDragging() {
  return useDnd().dragging !== null;
}

export function DropZone({ id, style, children, accessibilityLabel }: { id: string; style?: StyleProp<ViewStyle>; children?: ReactNode; accessibilityLabel?: string }) {
  const { zones } = useDnd();
  const ref = useCallback((v: HostInstance | null) => {
    if (v) zones.set(id, { view: v, box: null });
    else zones.delete(id);
  }, [id, zones]);
  return <View ref={ref} collapsable={false} style={style} accessibilityLabel={accessibilityLabel}>{children}</View>;
}

const SLOP = 18; // forgiving targets for small fingers

function hitTest(zones: Map<string, Zone>, x: number, y: number): string | null {
  let best: string | null = null;
  let bestD = Infinity;
  zones.forEach((z, id) => {
    const b = z.box;
    if (!b) return;
    if (x < b.x - SLOP || x > b.x + b.w + SLOP || y < b.y - SLOP || y > b.y + b.h + SLOP) return;
    const d = Math.hypot(x - (b.x + b.w / 2), y - (b.y + b.h / 2));
    if (d < bestD) { bestD = d; best = id; }
  });
  return best;
}

type DraggableProps = {
  /** Unique within the board. */
  id: string;
  /** Called on release over a zone. Return true to accept. */
  onDrop: (zoneId: string) => boolean;
  /** After an accepted drop has glided into its target. */
  onPlaced?: (zoneId: string) => void;
  /** Screen readers: activating the item (no dragging possible there). */
  onSelect?: () => void;
  disabled?: boolean;
  /** Keep the item in its target after an accepted drop (false = it returns home invisibly). */
  stayOnDrop?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  children: ReactNode;
};

export function Draggable({ id, onDrop, onPlaced, onSelect, disabled, stayOnDrop = false, style, accessibilityLabel, children }: DraggableProps) {
  const { zones, setHover, setDragging } = useDnd();
  const lock = useContext(ScrollLockCtx);
  const tx = useSharedValue(0), ty = useSharedValue(0), sc = useSharedValue(1), lifted = useSharedValue(0);
  const hoverRef = useRef<string | null>(null);

  const measureZones = () => zones.forEach((z) => z.view?.measureInWindow((x, y, w, h) => { z.box = { x, y, w, h }; }));
  const end = () => {
    lifted.set(0);
    hoverRef.current = null;
    setHover(null);
    setDragging(null);
    lock(false);
  };

  const pan = usePanGesture({
    runOnJS: true,
    enabled: !disabled,
    minDistance: 6,
    onBegin: () => { lock(true); measureZones(); },
    onActivate: () => {
      measureZones();
      lifted.set(1);
      sc.set(withSpring(1.12));
      setDragging(id);
      play('tap');
    },
    onUpdate: (e) => {
      tx.set(e.translationX); ty.set(e.translationY);
      const h = hitTest(zones, e.absoluteX, e.absoluteY);
      if (h !== hoverRef.current) { hoverRef.current = h; setHover(h); }
    },
    onDeactivate: (e) => {
      const zone = hitTest(zones, e.absoluteX, e.absoluteY);
      const box = zone ? zones.get(zone)?.box : null;
      if (zone && box && onDrop(zone)) {
        // Glide so the item's centre (≈ under the finger) lands on the target's centre.
        tx.set(withTiming(e.translationX + box.x + box.w / 2 - e.absoluteX, { duration: 180 }));
        ty.set(withTiming(e.translationY + box.y + box.h / 2 - e.absoluteY, { duration: 180 }));
        sc.set(withTiming(stayOnDrop ? 1 : 0.6, { duration: 180 }));
        setTimeout(() => {
          onPlaced?.(zone);
          if (!stayOnDrop) { tx.set(0); ty.set(0); sc.set(1); }
        }, 200);
      } else {
        if (zone) tx.set(withSequence(withTiming(e.translationX - 10, { duration: 60 }), withTiming(e.translationX + 10, { duration: 60 }), withSpring(0, { damping: 16 })));
        else tx.set(withSpring(0, { damping: 16 }));
        ty.set(withSpring(0, { damping: 16 }));
        sc.set(withSpring(1));
      }
      end();
    },
    onFinalize: () => lock(false),
  });

  // A tap shows the item is movable: a little hop (dragging is the way to answer).
  const tap = useTapGesture({
    runOnJS: true,
    enabled: !disabled,
    onActivate: () => {
      play('tap');
      ty.set(withSequence(withTiming(-14, { duration: 120 }), withSpring(0, { damping: 8 })));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const anim = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: sc.value }],
    zIndex: lifted.value ? 1000 : 0,
    elevation: lifted.value ? 12 : 0,
    shadowOpacity: lifted.value ? 0.3 : 0,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 8 },
    shadowColor: '#000',
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[style, anim]}
        accessible
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled: !!disabled }}
        accessibilityActions={onSelect ? [{ name: 'activate' }] : undefined}
        onAccessibilityAction={(e) => { if (e.nativeEvent.actionName === 'activate') onSelect?.(); }}
      >
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

/** Is VoiceOver / TalkBack on? Those users answer by activating items instead of dragging. */
export function useScreenReader(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isScreenReaderEnabled().then((v) => { if (alive) setOn(v); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setOn);
    return () => { alive = false; sub.remove(); };
  }, []);
  return on;
}
