import { useLayoutEffect, useRef } from 'react';
import { DotDisplay } from '@/visual-engine/display/dot-display';
import type { FigureName } from '@/visual-engine/display/figures';

export function DotFigure({
  name,
  className,
}: {
  name: FigureName;
  className: string;
}) {
  const host = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const canvas = document.createElement('canvas');
    const display = DotDisplay.create(canvas, name);
    if (!display) return;
    canvas.className = 'size-full';
    host.current!.append(canvas);
    display.refresh();

    return () => {
      display.dispose();
      canvas.remove();
    };
  }, [name]);

  return (
    <div
      ref={host}
      aria-hidden="true"
      className={'aspect-square ' + className}
    />
  );
}
