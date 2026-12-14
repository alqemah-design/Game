import { Redirect, useLocalSearchParams } from 'expo-router';
import { GAME_BY_ID } from '@/domain/games/catalog';
import type { GameId } from '@/domain/types';
import { GameShell } from '@/ui/components/GameShell';
import { GAME_BOARDS } from '@/ui/games/registry';
import { useAccess } from '@/ui/useAccess';
import { LockedScreen } from '@/ui/components/Locked';
import { Screen } from '@/ui/components/Screen';
import { goBack } from '@/ui/nav';

export default function GameScreen() {
  const { id } = useLocalSearchParams<{ id: GameId }>();
  const { isLocked } = useAccess();
  if (id === 'coloring') return <Redirect href="/art" />;
  const board = GAME_BOARDS[id];
  if (!GAME_BY_ID[id] || !board) return <Redirect href="/" />;
  // Freemium: a locked game opened directly (link, old shortcut) shows the locked screen instead.
  if (isLocked(id)) return <Screen><LockedScreen onLater={goBack} /></Screen>;
  return <GameShell key={id} gameId={id}>{board}</GameShell>;
}
