import { useState, type ReactNode } from 'react';
import type { DirectionId, RequestMode } from '../../../shared/request';
import { RequestContext, type RequestDialogState } from './request-context';
import { RequestDialog } from './RequestDialog';

export function RequestProvider({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<RequestDialogState | null>(null);
  const open = (mode: RequestMode, direction?: DirectionId) => setDialog({ mode, direction });
  const close = () => setDialog(null);

  return (
    <RequestContext.Provider value={{ open, close }}>
      {children}
      {dialog && <RequestDialog mode={dialog.mode} direction={dialog.direction} onClose={close} />}
    </RequestContext.Provider>
  );
}
