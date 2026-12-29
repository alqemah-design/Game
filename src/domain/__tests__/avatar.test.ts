import { AVATAR_PICS, DEFAULT_AVATAR, normalizeAvatar } from '../rewards/avatar';

describe('avatar', () => {
  it('keeps a valid picture', () => {
    for (const pic of AVATAR_PICS) expect(normalizeAvatar({ pic })).toEqual({ pic });
  });

  it('converts avatars drawn by earlier versions to the closest picture', () => {
    expect(normalizeAvatar({ kind: 'girl', hair: 'hijab', outfit: 'dress' })).toEqual({ pic: 'a7' });
    expect(normalizeAvatar({ kind: 'girl', hair: 'long' })).toEqual({ pic: 'a1' });
    expect(normalizeAvatar({ body: 'bear', hair: 'long', outfit: 'dress' })).toEqual({ pic: 'a1' });
    expect(normalizeAvatar({ kind: 'boy', outfit: 'thobe' })).toEqual({ pic: 'a4' });
    expect(normalizeAvatar({ kind: 'boy', accessory: 'glasses' })).toEqual({ pic: 'a6' });
    expect(normalizeAvatar({ kind: 'boy', accessory: 'cap' })).toEqual({ pic: 'a8' });
    expect(normalizeAvatar({ body: 'robot', hair: 'short' })).toEqual(DEFAULT_AVATAR);
  });

  it('repairs damaged data', () => {
    expect(normalizeAvatar(null)).toEqual(DEFAULT_AVATAR);
    expect(normalizeAvatar({ pic: 'a99' })).toEqual(DEFAULT_AVATAR);
  });
});
