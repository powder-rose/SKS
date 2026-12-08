import type { ReactNode } from 'react';
import type { DirectionId, RequestMode } from '../../../shared/request';
import { ActionButton } from '../ui/Button';
import { useRequestDialog } from './request-context';

interface Props {
  mode: RequestMode;
  direction?: DirectionId;
  children: ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary' | 'text';
  fullWidth?: boolean;
  arrow?: boolean;
}

export function RequestButton({ mode, direction, children, ...appearance }: Props) {
  const { open } = useRequestDialog();
  return (
    <ActionButton {...appearance} onClick={() => open(mode, direction)}>
      {children}
    </ActionButton>
  );
}
