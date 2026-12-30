import { expect, expectTypeOf, it } from 'vitest';
import { catalog, publicContent, publicRecord } from './public';
import type { ContentRecord } from './records';

it('keeps examples with their project or workflow step in the public view', () => {
  const { records } = publicContent;
  const byId = new Map(records.map(record => [record.id, record]));
  expect(byId.get('podcast')?.exampleId).toBe('podcast.retry');
  expect(byId.get('review')?.exampleId).toBe('podcast.cookies');
  expect(byId.get('config')?.exampleId).toBeUndefined();

  for (const record of records) {
    if (record.exampleId) expect(byId.has(record.exampleId)).toBe(true);
    for (const id of record.sourceIds)
      expect(catalog.labels.has(id)).toBe(true);
  }
});

it('projects only reviewed fields and source IDs into the tool view', () => {
  const input = {
    label: 'Demo',
    title: 'Example',
    text: 'Public fact',
    source: 'cv',
    links: ['config.repo'],
    codeAuthor: 'not-recorded',
    textAuthor: 'both',
    note: 'Private note',
    internal: 'Unreviewed',
    href: 'https://example.org',
  } as const;

  expect(publicRecord('demo', input)).toEqual({
    id: 'demo',
    label: 'Demo',
    title: 'Example',
    text: 'Public fact',
    sourceIds: ['cv', 'config.repo'],
    textAuthor: 'both',
    codeAuthor: 'not-recorded',
  });

  expectTypeOf<
    Omit<typeof input, 'textAuthor'>
  >().not.toMatchTypeOf<ContentRecord>();
  expectTypeOf<
    Omit<typeof input, 'codeAuthor'>
  >().not.toMatchTypeOf<ContentRecord>();
  expectTypeOf<
    Omit<typeof input, 'source'>
  >().not.toMatchTypeOf<ContentRecord>();
});
