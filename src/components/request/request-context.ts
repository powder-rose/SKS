import { createContext, useContext } from 'react';
import type { DirectionId, RequestMode } from '../../../shared/request';

export interface RequestDialogState {
  mode: RequestMode;
  direction?: DirectionId;
}

export interface RequestDialogContext {
  open: (mode: RequestMode, direction?: DirectionId) => void;
  close: () => void;
}

export const RequestContext = createContext<RequestDialogContext | null>(null);

export function useRequestDialog(): RequestDialogContext {
  const context = useContext(RequestContext);
  if (!context) throw new Error('RequestDialogProvider is missing');
  return context;
}
