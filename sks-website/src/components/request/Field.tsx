import { useId, type ReactNode } from 'react';
import styles from './RequestForm.module.css';

interface Props {
  label: string;
  error?: string;
  children: (id: string, errorId: string | undefined) => ReactNode;
}

export function Field({ label, error, children }: Props) {
  const id = useId();
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {children(id, errorId)}
      {error && (
        <p id={errorId} className={styles.fieldError}>
          {error}
        </p>
      )}
    </div>
  );
}
