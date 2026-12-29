/**
 * Pictures of the app's look (Kids UI Kit): 3D game icons, navigation icons and character avatars.
 * WebP, transparent, sized for 3× screens.
 */
import type { GameId } from '@/domain/types';
import type { AvatarPic } from '@/domain/rewards/avatar';

export const GAME_ART: Record<GameId, number> = {
  shapeMatch: require('../../../assets/theme/icons/shapes.webp'),
  fruitsVeggies: require('../../../assets/theme/icons/produce.webp'),
  memoryCards: require('../../../assets/theme/icons/memory.webp'),
  arabicLetters: require('../../../assets/theme/icons/arabic.webp'),
  recycling: require('../../../assets/theme/icons/recycling.webp'),
  coloring: require('../../../assets/theme/icons/art.webp'),
  soundLetter: require('../../../assets/theme/icons/alphabet.webp'),
  capitalSmall: require('../../../assets/theme/icons/case.webp'),
  sortingNumbers: require('../../../assets/theme/icons/numbers.webp'),
  patternCompletion: require('../../../assets/theme/icons/patterns.webp'),
  wordBuilder: require('../../../assets/theme/icons/words.webp'),
  whatChanged: require('../../../assets/theme/icons/changes.webp'),
  mirror: require('../../../assets/theme/icons/mirror.webp'),
  tellingTime: require('../../../assets/theme/icons/clock.webp'),
  mathChallenge: require('../../../assets/theme/icons/math.webp'),
  market: require('../../../assets/theme/icons/market.webp'),
  countryFlags: require('../../../assets/theme/icons/flags.webp'),
  ticTacToe: require('../../../assets/theme/icons/xo.webp'),
  maze: require('../../../assets/theme/icons/maze.webp'),
  numberMemory: require('../../../assets/theme/icons/focus.webp'),
  colorSequence: require('../../../assets/theme/icons/sequence.webp'),
};

export const UI_ART = {
  home: require('../../../assets/theme/icons/home.webp'),
  trophy: require('../../../assets/theme/icons/trophy.webp'),
  palette: require('../../../assets/theme/icons/palette.webp'),
  settings: require('../../../assets/theme/icons/settings.webp'),
  star: require('../../../assets/theme/icons/star.webp'),
  diamond: require('../../../assets/theme/icons/diamond.webp'),
  sticker: require('../../../assets/theme/icons/sticker.webp'),
  little: require('../../../assets/theme/icons/little.webp'),
  books: require('../../../assets/theme/icons/books.webp'),
  rocket: require('../../../assets/theme/icons/rocket.webp'),
  hatch: require('../../../assets/theme/icons/hatch.webp'),
} as const;

export const AVATAR_ART: Record<AvatarPic, number> = {
  a1: require('../../../assets/theme/avatars/a1.webp'),
  a2: require('../../../assets/theme/avatars/a2.webp'),
  a3: require('../../../assets/theme/avatars/a3.webp'),
  a4: require('../../../assets/theme/avatars/a4.webp'),
  a5: require('../../../assets/theme/avatars/a5.webp'),
  a6: require('../../../assets/theme/avatars/a6.webp'),
  a7: require('../../../assets/theme/avatars/a7.webp'),
  a8: require('../../../assets/theme/avatars/a8.webp'),
  a9: require('../../../assets/theme/avatars/a9.webp'),
  a10: require('../../../assets/theme/avatars/a10.webp'),
};

/** Card colour families: light top, deeper bottom, darker raised edge. */
export const TONES = {
  sky: { light: '#DDF5FF', shade: '#ABE4FF', edge: '#69BDE9' },
  peach: { light: '#FFE9D6', shade: '#FFC7A4', edge: '#F49564' },
  lilac: { light: '#F2E5FF', shade: '#DFC4FF', edge: '#B187EB' },
  mint: { light: '#DDFFE8', shade: '#ADF4D2', edge: '#67CC9C' },
  rose: { light: '#FFE6F0', shade: '#FFBDD9', edge: '#EA86AD' },
  yellow: { light: '#FFF6CD', shade: '#FFDF8D', edge: '#E7B04E' },
  aqua: { light: '#DDFFFA', shade: '#A7EBED', edge: '#5AC6C6' },
  lily: { light: '#E6EBFF', shade: '#C5CEFF', edge: '#8C99E7' },
} as const;
export type Tone = keyof typeof TONES;

export const GAME_TONE: Record<GameId, Tone> = {
  shapeMatch: 'sky', fruitsVeggies: 'peach', memoryCards: 'lilac', arabicLetters: 'mint', recycling: 'mint', coloring: 'rose',
  soundLetter: 'yellow', capitalSmall: 'peach', sortingNumbers: 'sky', patternCompletion: 'lilac', wordBuilder: 'mint',
  whatChanged: 'sky', mirror: 'rose', tellingTime: 'yellow', mathChallenge: 'rose', market: 'peach', countryFlags: 'sky',
  ticTacToe: 'lily', maze: 'mint', numberMemory: 'rose', colorSequence: 'yellow',
};
