import { describe, expect, it } from 'vitest';
import { RecipeImageSchema } from '../image.ts';

const validImage = {
  id: 'img-1',
  url: 'https://images.example.org/soup.jpg',
  altText: 'A bowl of soup',
  attribution: {
    creator: 'Jane Doe',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    sourcePageUrl: 'https://images.example.org/source',
  },
};

describe('RecipeImageSchema', () => {
  it('accepts an image with full attribution', () => {
    const result = RecipeImageSchema.parse(validImage);
    expect(result.attribution.creator).toBe('Jane Doe');
  });

  it('defaults isPrimary to false', () => {
    const result = RecipeImageSchema.parse(validImage);
    expect(result.isPrimary).toBe(false);
  });

  it('rejects an image with no attribution', () => {
    const { attribution: _attribution, ...rest } = validImage;
    expect(() => RecipeImageSchema.parse(rest)).toThrow();
  });

  it('rejects attribution missing a creator', () => {
    const { creator: _creator, ...restAttribution } = validImage.attribution;
    expect(() => RecipeImageSchema.parse({ ...validImage, attribution: restAttribution })).toThrow();
  });

  it('rejects a non-URL image url', () => {
    expect(() => RecipeImageSchema.parse({ ...validImage, url: 'not-a-url' })).toThrow();
  });
});
