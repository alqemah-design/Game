import { Image } from 'react-native';
import type { Avatar } from '@/domain/rewards/avatar';
import { AVATAR_ART } from '../theme/art';

/** The child's character picture (round, with its own frame). */
export function AvatarView({ avatar, size = 96 }: { avatar: Avatar; size?: number }) {
  return <Image source={AVATAR_ART[avatar.pic]} style={{ width: size, height: size }} resizeMode="contain" accessibilityIgnoresInvertColors />;
}
