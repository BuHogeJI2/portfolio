import { describe, expect, it } from 'vitest';
import { catalog } from '../content/public';
import { demoSources, traces } from './__fixtures__/h1';
import { scenarios } from './__fixtures__/states';
import { resolveBlock } from './blocks';
import { fieldState } from './field';
import { resolveQuestion, type Question } from './question';
import { reduceRun, startRun } from './run';

const signal = new AbortController().signal;
const ask = (question: Question) =>
  resolveQuestion({ ...question, availability: 'available' }, signal);

describe('prepared questions', () => {
  it.each([
    ['  WHAT has    Dmitry built?! ', 'built', 'podcast'],
    ['Show me his projects', 'built', 'podcast'],
    ['How does Dmitry work with agents?', 'agents', 'context'],
    ['What is his background?', 'experience', 'travel'],
  ])('preserves the original wording of %s', (text, topic, selected) => {
    expect(ask({ text, project: 'config' })).toEqual({
      kind: 'prepared',
      text,
      topic,
      selected,
    });
  });

  it('scopes a follow-up to the selected project and clears context on topic change', () => {
    const text = 'How does it handle failures?';
    expect(ask({ text, project: 'podcast' })).toMatchObject({
      kind: 'prepared',
      selected: 'podcast',
      example: 'podcast.retry',
    });
    expect(ask({ text: 'ai-config', project: 'podcast' })).toMatchObject({
      kind: 'prepared',
      selected: 'config',
    });
    expect(ask({ text, project: 'config' })).toEqual({
      kind: 'live-request',
      text,
      contextIds: ['config'],
      signal,
    });
    expect(ask({ text })).toMatchObject({
      kind: 'live-request',
      contextIds: [],
    });
    expect(
      ask({
        text: 'How does the podcast feed handle failures?',
        project: 'config',
      }),
    ).toMatchObject({ kind: 'prepared', selected: 'podcast' });
  });

  it('does not guess at a topic from keywords or inherited property names', () => {
    for (const text of [
      'What might his next projects cost?',
      'constructor',
      'Tell me about agents in telecom',
    ]) {
      expect(ask({ text })).toEqual({
        kind: 'live-request',
        text,
        contextIds: [],
        signal,
      });
    }
  });

  it('rejects unknown context IDs before passing a question to the live adapter', () => {
    // @ts-expect-error A project ID from navigation can be outside the public set.
    expect(ask({ text: 'Any more details?', project: 'constructor' })).toEqual({
      kind: 'ignored',
    });
  });

  it.each(scenarios.availability)(
    'keeps local answers and drafts when %s',
    availability => {
      expect(
        resolveQuestion({ text: 'projects', availability }, signal).kind,
      ).toBe('prepared');
      const text = '  Is there more evidence? ';
      expect(
        resolveQuestion({ text, availability, project: 'config' }, signal),
      ).toEqual({
        kind: 'fallback',
        reason: availability,
        text,
        project: 'config',
      });
    },
  );

  it('ignores cancelled, blank, oversized and duplicate submissions', () => {
    const availability = 'available';
    const pending = { text: 'Question', project: 'config' } as const;
    expect(ask({ text: ' \t\n' }).kind).toBe('ignored');
    expect(ask({ text: 'x'.repeat(200) }).kind).toBe('live-request');
    expect(ask({ text: 'x'.repeat(201) }).kind).toBe('ignored');
    expect(
      resolveQuestion({ ...pending, pending, availability }, signal).kind,
    ).toBe('ignored');
    expect(
      resolveQuestion(
        { ...pending, pending, project: 'podcast', availability },
        signal,
      ).kind,
    ).toBe('live-request');
    expect(
      resolveQuestion({ ...pending, availability }, AbortSignal.abort()).kind,
    ).toBe('ignored');
  });
});

describe('field activity', () => {
  const base = { focused: false, text: '', availability: 'available' } as const;

  it('separates focus, typing and service availability from execution', () => {
    expect(fieldState(base)).toMatchObject({
      glyph: 'rest',
      activity: 'idle',
      hint: null,
      canSubmit: false,
    });
    expect(fieldState({ ...base, focused: true })).toMatchObject({
      glyph: 'waiting',
      hint: 'live',
      activity: 'idle',
    });
    expect(
      fieldState({ ...base, focused: true, text: 'x'.repeat(200) }),
    ).toMatchObject({
      glyph: 'typing',
      remaining: 0,
      canSubmit: true,
      activity: 'idle',
    });
    expect(fieldState({ ...base, text: 'x'.repeat(201) }).canSubmit).toBe(
      false,
    );
    expect(fieldState({ ...base, availability: 'unavailable' }).hint).toBe(
      'unavailable',
    );
    expect(
      fieldState({ ...base, text: 'draft', run: scenarios.textOnly }),
    ).toMatchObject({ glyph: 'rest', activity: 'idle' });
  });

  it('uses observed live events for processing, lookup and completion', () => {
    let run = startRun({
      runId: 'r1',
      origin: 'live',
      contentVersion: demoSources.version,
    });
    expect(fieldState({ ...base, run }).activity).toBe('idle');
    const activity = traces.success.map(event => {
      run = reduceRun(run, { type: 'receive', event }, demoSources);
      return fieldState({ ...base, run }).activity;
    });
    expect(activity).toEqual(['processing', 'tool', 'processing', 'completed']);
  });
});

describe('visual block resolution', () => {
  it('only resolves a registered ID in its matching section', () => {
    for (const [type, id] of [
      ['project', 'podcast'],
      ['workflow', 'review'],
      ['timeline', 'travel'],
    ]) {
      expect(resolveBlock({ type, id }, catalog)).toMatchObject({ type, id });
    }
    expect(resolveBlock({ type: 'source', id: 'cv' }, catalog)).toMatchObject({
      source: { id: 'cv' },
    });
  });

  it('allows text fallback for untrusted or withdrawn references', () => {
    for (const block of [
      null,
      scenarios.unsupportedBlock,
      { type: 'source', id: 'unknown' },
      { type: 'project', id: 'constructor' },
      { type: 'timeline', id: 'config' },
      { type: 'source', id: 'cv', href: 'https://example.org' },
      { type: 'project', id: 'podcast', html: '<b>untrusted</b>' },
    ]) {
      expect(resolveBlock(block, catalog)).toBeUndefined();
    }
    expect(
      resolveBlock({ type: 'project', id: 'podcast' }, demoSources),
    ).toBeUndefined();
    const blankLabel = {
      ...catalog,
      labels: new Map(catalog.labels).set('podcast.repo', '  '),
    };
    expect(
      resolveBlock({ type: 'source', id: 'podcast.repo' }, blankLabel),
    ).toBeUndefined();
    expect(
      resolveBlock({ type: 'project', id: 'podcast' }, blankLabel),
    ).toBeUndefined();
  });
});
