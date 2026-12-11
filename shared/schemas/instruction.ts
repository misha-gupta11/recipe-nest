import { z } from 'zod';
import { IdSchema } from './primitives.ts';

/**
 * A single cooking step. `step` is the 1-based position within its group,
 * checked for correct, gap-free ordering at the group level below.
 */
export const InstructionSchema = z.strictObject({
  id: IdSchema,
  step: z.number().int().positive(),
  text: z.string().min(1).max(2000),
  /** Optional step timer, in seconds (e.g. "simmer for 10 minutes" → 600). */
  timerSeconds: z.number().int().positive().optional(),
  note: z.string().max(500).optional(),
});

export type Instruction = z.infer<typeof InstructionSchema>;

/**
 * A titled or untitled group of instructions. Steps must be uniquely and
 * sequentially numbered 1..n within the group — this catches both
 * duplicate step numbers and gapped/out-of-order steps, without requiring
 * the array's storage order to match (so saved reordering is well-defined).
 */
export const InstructionGroupSchema = z
  .strictObject({
    id: IdSchema,
    title: z.string().min(1).max(200).optional(),
    instructions: z.array(InstructionSchema).min(1),
  })
  .superRefine((group, ctx) => {
    const steps = group.instructions.map((instruction) => instruction.step);
    const sorted = [...steps].sort((a, b) => a - b);
    const expected = steps.map((_, index) => index + 1);
    const isSequential = sorted.every((value, index) => value === expected[index]);

    if (!isSequential) {
      const seen = new Set<number>();
      const duplicates = new Set<number>();
      for (const step of steps) {
        if (seen.has(step)) duplicates.add(step);
        seen.add(step);
      }

      ctx.addIssue({
        code: 'custom',
        message:
          duplicates.size > 0
            ? `duplicate instruction step number(s): ${[...duplicates].join(', ')}`
            : `instruction steps must be sequential starting at 1 (got: ${steps.join(', ')})`,
        path: ['instructions'],
      });
    }
  });

export type InstructionGroup = z.infer<typeof InstructionGroupSchema>;
