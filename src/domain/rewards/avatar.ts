/**
 * Avatar = one of the ready-made character pictures (assets/theme/avatars/a1…a10).
 * Kept as an object so later versions can add more (e.g. a photo) without a data migration.
 */
export const AVATAR_PICS = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'a10'] as const;
export type AvatarPic = (typeof AVATAR_PICS)[number];
export type Avatar = { pic: AvatarPic };

/** Who is in each picture, for screen readers and for converting old avatars. */
export const AVATAR_INFO: Record<AvatarPic, { kind: 'boy' | 'girl' }> = {
  a1: { kind: 'girl' }, a2: { kind: 'boy' }, a3: { kind: 'girl' }, a4: { kind: 'boy' }, a5: { kind: 'girl' },
  a6: { kind: 'boy' }, a7: { kind: 'girl' }, a8: { kind: 'boy' }, a9: { kind: 'girl' }, a10: { kind: 'boy' },
};

export const DEFAULT_AVATAR: Avatar = { pic: 'a2' };

const isPic = (v: unknown): v is AvatarPic => typeof v === 'string' && (AVATAR_PICS as readonly string[]).includes(v);

/**
 * Repairs saved avatars. Avatars drawn by earlier versions (boy/girl with hair, outfit, accessory)
 * become the closest picture: hijab → a7, shemagh/thobe → a4, glasses → a6, cap → a8, other girls → a1.
 */
export function normalizeAvatar(raw: unknown): Avatar {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  if (isPic(r.pic)) return { pic: r.pic };
  const girl = r.kind === 'girl' || (r.kind !== 'boy' && (r.outfit === 'dress' || r.hair === 'long'));
  if (girl) return { pic: r.hair === 'hijab' ? 'a7' : 'a1' };
  if (r.outfit === 'thobe') return { pic: 'a4' };
  if (r.accessory === 'glasses') return { pic: 'a6' };
  if (r.accessory === 'cap') return { pic: 'a8' };
  return DEFAULT_AVATAR;
}
