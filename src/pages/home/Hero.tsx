import { pages } from '../../app/routes';
import { RequestButton } from '../../components/request/RequestButton';
import { ActionLink } from '../../components/ui/Button';
import styles from './Home.module.css';

const applications = [
  { title: 'Газопроводы', description: 'Трубопроводная продукция' },
  { title: 'Водопроводы', description: 'Комплектация по запросу' },
  { title: 'Технические файлы', description: 'Чертежи и спецификации' },
];

export function Hero() {
  return (
    <>
      <section className={`container ${styles.hero}`}>
        <div className={styles.heroCopy}>
          <p className="eyebrow">Трубопроводная продукция</p>
          <h1>Трубопроводная продукция для промышленных проектов</h1>
          <p className={styles.heroDescription}>
            Соединительные детали, трубы и фланцы.
            <br />
            <span className={styles.desktopCopy}>Запросы на детали по чертежам заказчика.</span>
            <span className={styles.mobileCopy}>Детали по чертежам.</span>
          </p>
          <div className={styles.heroActions}>
            <RequestButton mode="quote">
              <span className={styles.desktopCopy}>Запросить коммерческое предложение</span>
              <span className={styles.mobileCopy}>Запросить КП</span>
            </RequestButton>
            <ActionLink href={pages.products.path} variant="secondary" arrow={false}>
              Смотреть продукцию
            </ActionLink>
          </div>
          <p className={styles.heroHint}>Передайте требования или приложите спецификацию.</p>
        </div>
        <img
          className={styles.heroImage}
          src="/images/hero.webp"
          alt="Металлические трубы, отвод и фланец"
          width="1122"
          height="1402"
          fetchPriority="high"
        />
      </section>
      <div className={styles.applications}>
        <div className={`container ${styles.applicationGrid}`}>
          {applications.map((application) => (
            <div key={application.title}>
              <h2>{application.title}</h2>
              <p>{application.description}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
