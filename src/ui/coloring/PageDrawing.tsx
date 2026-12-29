import { G, Path } from 'react-native-svg';
import type { ColoringPage } from '@/domain/content/coloringPages';

const INK = '#1F2937';

/**
 * The page's regions with their colours, plus its line art. Goes inside an Svg whose viewBox is the page's.
 * Drawn pages: each region is outlined in its own colour (closes hairline gaps), and the line art on top
 * swallows taps so touching a line never colours the background behind it.
 */
export function PageDrawing({ page, fills, onFill }: { page: ColoringPage; fills: Record<string, string>; onFill?: (regionId: string) => void }) {
  if (!page.outline) {
    return (
      <G>
        {page.regions.map((r) => (
          <Path key={r.id} d={r.d} fill={fills[r.id] ?? '#FFFFFF'} stroke={INK} strokeWidth={3} strokeLinejoin="round"
            onPress={onFill ? () => onFill(r.id) : undefined} />
        ))}
      </G>
    );
  }
  return (
    <G>
      {page.regions.map((r) => {
        const c = fills[r.id] ?? '#FFFFFF';
        return (
          <Path key={r.id} d={r.d} fill={c} stroke={c} strokeWidth={0.6} strokeLinejoin="round" fillRule={page.evenOdd ? 'evenodd' : 'nonzero'}
            onPress={onFill ? () => onFill(r.id) : undefined} />
        );
      })}
      <Path d={page.outline} fill={INK} fillRule="evenodd" onPress={onFill ? () => {} : undefined} />
    </G>
  );
}
