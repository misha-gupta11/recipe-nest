import { describe, expect, it } from 'vitest';
import { ContributorSchema, RecipeNoteSchema } from '../contributor.ts';

describe('ContributorSchema (public contributor data must not expose private account information)', () => {
  it('accepts a contributor id and display name', () => {
    const result = ContributorSchema.parse({ contributorId: 'user-1', displayName: 'Jane Cook' });
    expect(result).toEqual({ contributorId: 'user-1', displayName: 'Jane Cook' });
  });

  it('rejects an email field — there is no such field to populate', () => {
    const result = ContributorSchema.safeParse({
      contributorId: 'user-1',
      displayName: 'Jane Cook',
      email: 'jane@example.com',
    });
    expect(result.success).toBe(false);
  });

  it('rejects any other private-account-shaped field (auth tokens, provider ids, etc.)', () => {
    for (const field of ['email', 'passwordHash', 'oauthProvider', 'providerUserId', 'sessionToken']) {
      const result = ContributorSchema.safeParse({
        contributorId: 'user-1',
        displayName: 'Jane Cook',
        [field]: 'leaked-value',
      });
      expect(result.success).toBe(false);
    }
  });

  it('exposes exactly two public fields', () => {
    const result = ContributorSchema.parse({ contributorId: 'user-1', displayName: 'Jane Cook' });
    expect(Object.keys(result).sort()).toEqual(['contributorId', 'displayName']);
  });
});

describe('RecipeNoteSchema', () => {
  it('accepts a note with an optional author reference, never an email', () => {
    const result = RecipeNoteSchema.parse({ id: 'note-1', text: 'Great with extra lime.', authorId: 'user-1' });
    expect(result.authorId).toBe('user-1');
  });

  it('rejects an email field', () => {
    const result = RecipeNoteSchema.safeParse({ id: 'note-1', text: 'Great.', email: 'jane@example.com' });
    expect(result.success).toBe(false);
  });
});
