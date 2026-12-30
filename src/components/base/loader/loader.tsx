import { ReactElement } from 'react';

export function Loader(): ReactElement {
  return (
    <div
      role="status"
      className="eyebrow flex min-h-[50svh] items-center justify-center"
    >
      Loading…
    </div>
  );
}
