import { useId, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

/**
 * A colour gradient that fills its parent (put it first inside a View with overflow hidden).
 * The parent's background shows until the size is known; the drawing is sized in points because
 * percentage sizes are not reliable for an absolutely placed Svg on iOS.
 */
export function Gradient({ from, to, vertical }: { from: string; to: string; vertical?: boolean }) {
  const id = `g${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none"
      onLayout={(e) => { const { width: w, height: h } = e.nativeEvent.layout; setSize((s) => (s && s.w === w && s.h === h ? s : { w, h })); }}>
      {size && size.w > 0 && size.h > 0 && (
        <Svg width={size.w} height={size.h}>
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2={vertical ? '0' : '1'} y2="1">
              <Stop offset="0" stopColor={from} />
              <Stop offset="1" stopColor={to} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={size.w} height={size.h} fill={`url(#${id})`} />
        </Svg>
      )}
    </View>
  );
}
