import { useReducedMotion } from 'react-native-reanimated';

/**
 * Entrance animations only when the system allows motion. With "remove animations" / reduce motion
 * on, a delayed entering animation can leave content invisible on Android (found on a real
 * emulator: the owl's instructions never appeared), so the content is shown directly instead.
 */
export function useEnter() {
  const reduce = useReducedMotion();
  return <T,>(animation: T): T | undefined => (reduce ? undefined : animation);
}
