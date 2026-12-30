import type { SourceCatalog } from '../../content/sources';
import success from './h1-success.jsonl?raw';
import missing from './h1-missing.jsonl?raw';
import cancel from './h1-cancel.jsonl?raw';

function readTrace(lines: string): unknown[] {
  return lines
    .trim()
    .split('\n')
    .map(line => JSON.parse(line));
}

export const traces = {
  success: readTrace(success),
  missing: readTrace(missing),
  cancel: readTrace(cancel),
};

export const demoSources: SourceCatalog = {
  version: 'demo-1',
  labels: new Map([['demo.readme', 'Demo README']]),
  urls: new Map([['demo.readme', '/demo/readme']]),
};
