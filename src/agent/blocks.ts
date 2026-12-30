import { z } from 'zod';
import { publicRecord } from '../content/public';
import {
  experience,
  projects,
  workflow,
  type ContentRecord,
} from '../content/records';
import { resolveSource, type SourceCatalog } from '../content/sources';

const sections = { project: projects, workflow, timeline: experience };
const block = z.strictObject({
  type: z.enum(['project', 'workflow', 'timeline', 'source']),
  id: z.string(),
});

export function resolveBlock(value: unknown, catalog: SourceCatalog) {
  const parsed = block.safeParse(value);
  if (!parsed.success) return undefined;

  const { type, id } = parsed.data;
  if (type === 'source') {
    const source = resolveSource(catalog, id);
    return source && ({ type, source } as const);
  }

  const entries: Readonly<Record<string, ContentRecord>> = sections[type];
  if (!Object.hasOwn(entries, id)) return undefined;

  const record = publicRecord(id, entries[id]);
  if (record.sourceIds.some(sourceId => !resolveSource(catalog, sourceId)))
    return undefined;

  return { type, id, record } as const;
}
