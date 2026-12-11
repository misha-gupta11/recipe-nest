import { describe, expect, it } from 'vitest';
import { InstructionGroupSchema } from '../instruction.ts';

function group(steps: Array<{ id: string; step: number; text: string }>) {
  return { id: 'steps-1', instructions: steps };
}

describe('InstructionGroupSchema', () => {
  it('accepts correctly ordered, sequential steps', () => {
    const result = InstructionGroupSchema.parse(
      group([
        { id: 's1', step: 1, text: 'Chop onions.' },
        { id: 's2', step: 2, text: 'Sauté onions.' },
        { id: 's3', step: 3, text: 'Serve.' },
      ]),
    );
    expect(result.instructions).toHaveLength(3);
  });

  it('accepts an optional instruction timer', () => {
    const result = InstructionGroupSchema.parse({
      id: 'steps-1',
      instructions: [{ id: 's1', step: 1, text: 'Simmer for 10 minutes.', timerSeconds: 600 }],
    });
    expect(result.instructions[0].timerSeconds).toBe(600);
  });

  it('rejects duplicate step numbers', () => {
    expect(() =>
      InstructionGroupSchema.parse(
        group([
          { id: 's1', step: 1, text: 'Chop onions.' },
          { id: 's2', step: 1, text: 'Sauté onions.' },
        ]),
      ),
    ).toThrow();
  });

  it('rejects out-of-order / gapped steps', () => {
    expect(() =>
      InstructionGroupSchema.parse(
        group([
          { id: 's1', step: 1, text: 'Chop onions.' },
          { id: 's2', step: 3, text: 'Sauté onions.' },
        ]),
      ),
    ).toThrow();
  });

  it('rejects steps not starting at 1', () => {
    expect(() =>
      InstructionGroupSchema.parse(group([{ id: 's1', step: 2, text: 'Chop onions.' }])),
    ).toThrow();
  });

  it('rejects an empty instruction list', () => {
    expect(() => InstructionGroupSchema.parse(group([]))).toThrow();
  });

  it('rejects a negative timer', () => {
    expect(() =>
      InstructionGroupSchema.parse({
        id: 'steps-1',
        instructions: [{ id: 's1', step: 1, text: 'Simmer.', timerSeconds: -5 }],
      }),
    ).toThrow();
  });
});
