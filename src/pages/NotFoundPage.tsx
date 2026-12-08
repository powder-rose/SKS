import { ActionLink } from '../components/ui/Button';
import styles from './InnerPages.module.css';

export function NotFoundPage() {
  return (
    <section className={`container ${styles.notFound}`}>
      <p className="eyebrow">404</p>
      <h1>Страница не найдена</h1>
      <p>Проверьте адрес или вернитесь на главную страницу.</p>
      <ActionLink href="/">На главную</ActionLink>
    </section>
  );
}
