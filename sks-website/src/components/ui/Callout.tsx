import type { ReactNode } from 'react';
import styles from './Callout.module.css';

export function Callout({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action: ReactNode;
}) {
  return (
    <div className={styles.callout}>
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <div className={styles.action}>{action}</div>
    </div>
  );
}
