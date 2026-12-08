import { company } from '../../content/company';
import styles from './Layout.module.css';

export function Logo({ href }: { href: string }) {
  return (
    <a className={styles.logo} href={href} aria-label="СКС — главная">
      <span className={styles.logoMark}>{company.shortName}</span>
      <span className={styles.logoDetails}>
        <span>{company.name}</span>
        <span>{company.description}</span>
      </span>
    </a>
  );
}
