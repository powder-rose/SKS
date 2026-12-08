import { pages } from '../../app/routes';
import { ActionLink } from '../../components/ui/Button';
import styles from './Home.module.css';

export function CompanyPreview() {
  return (
    <section className="section section--stone">
      <div className={`container ${styles.companyPreview}`}>
        <div>
          <p className="eyebrow">О компании</p>
          <h2>
            Продукция
            <br />
            под задачи
            <br />
            вашего проекта
          </h2>
        </div>
        <div className={styles.companyCopy}>
          <p className={styles.companyLead}>
            ООО «СКС» работает с запросами на поставку трубопроводной продукции и деталей по
            технической документации заказчика.
          </p>
          <p>
            Расскажите о проекте, укажите необходимые позиции и приложите спецификацию. Обсудим
            требования и условия поставки.
          </p>
          <ActionLink href={pages.about.path} variant="text">
            Подробнее о компании
          </ActionLink>
        </div>
      </div>
    </section>
  );
}
