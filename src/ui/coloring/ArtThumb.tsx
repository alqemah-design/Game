import Svg, { Path, Text as SvgText } from 'react-native-svg';
import { PAGE_BY_ID, viewBoxOf } from '@/domain/content/coloringPages';
import { PageDrawing } from './PageDrawing';
import type { Artwork } from '@/domain/progress';

/** Re-renders a saved artwork from its vector data (tiny on disk compared with Base64 PNGs). */
export function ArtThumb({ art, size }: { art: Artwork; size: number }) {
  const page = PAGE_BY_ID[art.pageId];
  if (!page) return null;
  const vb = viewBoxOf(page);
  const k = vb[2] / 300;
  return (
    <Svg width={size} height={size} viewBox={vb.join(' ')}>
      <PageDrawing page={page} fills={art.fills} />
      {art.strokes.map((s, i) => <Path key={i} d={s.d} stroke={s.color} strokeWidth={s.width} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
      {art.stickers.map((s, i) => <SvgText key={i} x={s.x} y={s.y + 12 * k} fontSize={34 * k} textAnchor="middle">{s.emoji}</SvgText>)}
    </Svg>
  );
}
