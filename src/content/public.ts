import { records, type ContentRecord } from './records';
import { sourceLabels, sourceUrls, type SourceCatalog } from './sources';

const version = '2026-12-30.1';

export function publicRecord(id: string, record: ContentRecord) {
  const { label, title, text, source, links, textAuthor, codeAuthor } = record;
  return {
    id,
    label,
    title,
    text,
    textAuthor,
    codeAuthor,
    sourceIds: Object.freeze([source, ...(links ?? [])]),
    ...(record.exampleId && { exampleId: record.exampleId }),
    ...('from' in record && { from: record.from, to: record.to }),
    ...('stack' in record && {
      role: record.role,
      stack: Object.freeze([...record.stack]),
      problem: record.problem,
      result: record.result,
    }),
  } as const;
}

export const publicContent = Object.freeze({
  version,
  records: Object.freeze(
    Object.entries(records).map(([id, record]) =>
      Object.freeze(publicRecord(id, record)),
    ),
  ),
});

const activeSources = new Set(
  publicContent.records.flatMap(record => record.sourceIds),
);

export const catalog: SourceCatalog = {
  version,
  labels: new Map([...activeSources].map(id => [id, sourceLabels[id]])),
  urls: new Map(Object.entries(sourceUrls)),
};
