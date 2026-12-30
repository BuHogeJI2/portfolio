import { PropsWithChildren, ReactElement } from 'react';
import clsx from 'clsx';

interface ContainerProps extends PropsWithChildren {
  className?: string;
}

export function Container({
  children,
  className,
}: ContainerProps): ReactElement {
  return <div className={clsx('page-width', className)}>{children}</div>;
}
