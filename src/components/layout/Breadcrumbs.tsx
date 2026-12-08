import styles from './Layout.module.css';

export function Breadcrumbs({ label }: { label: string }) {
  return (
    <nav className={styles.breadcrumbs} aria-label="Хлебные крошки">
      <a href="../">Главная</a>
      <span aria-hidden="true"> / </span>
      <span aria-current="page">{label}</span>
    </nav>
  );
}
