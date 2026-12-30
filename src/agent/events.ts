import { z } from 'zod';

export const protocolVersion = 1;
const id = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/);
const callId = id;
const sourceIds = z.array(id);
const code = z.literal('NOT_FOUND');
const elapsedMs = z.number().nonnegative().optional();

const envelope = z.strictObject({
  v: z.literal(protocolVersion),
  runId: id,
  seq: z.int().positive(),
});

function event<T extends string, P extends z.ZodRawShape>(type: T, payload: P) {
  return envelope.extend({
    type: z.literal(type),
    payload: z.strictObject(payload),
  });
}

export const runEvent = z.discriminatedUnion('type', [
  event('run.started', {}),
  event('tool.started', { callId, toolId: z.literal('lookupProject') }),
  event('tool.succeeded', { callId, sourceIds }),
  event('tool.failed', { callId, code }),
  event('tool.cancelled', { callId }),
  event('run.completed', {
    output: z.string().refine(text => text.trim().length > 0),
    sourceIds,
    elapsedMs,
  }),
  event('run.failed', { code, elapsedMs }),
  event('run.cancelled', { elapsedMs }),
]);

export type RunEvent = z.infer<typeof runEvent>;
