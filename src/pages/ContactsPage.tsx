import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { RequestButton } from '../components/request/RequestButton';
import { company } from '../content/company';
import { CompanyContactDetails } from './CompanyContactDetails';
import styles from './InnerPages.module.css';

export function ContactsPage() {
  return (
    <div className={`container ${styles.page}`}>
      <Breadcrumbs label="Контакты" />
      <div className={styles.contactIntro}>
        <h1>Контакты</h1>
        <h2>
          Свяжитесь с нами
          <br />
          удобным способом
        </h2>
        <p>
          Оставьте запрос на поставку или закажите обратный звонок. Для предметного обсуждения
          приложите спецификацию.
        </p>
      </div>
      <div className={styles.contactCards}>
        <div className={styles.contactCard}>
          <p>Телефон</p>
          <a className={styles.contactValue} href={`tel:${company.phone.replace(/[^+\d]/g, '')}`}>
            {company.phone}
          </a>
          <RequestButton mode="callback" variant="text">
            Заказать звонок
          </RequestButton>
        </div>
        <div className={styles.contactCard}>
          <p>Электронная почта</p>
          <a className={styles.contactValue} href={`mailto:${company.email}`}>
            {company.email}
          </a>
          <RequestButton mode="quote" variant="text">
            Отправить запрос
          </RequestButton>
        </div>
      </div>
      <div className={styles.contactDetails}>
        <div className={styles.details}>
          <h2>{company.legalName}</h2>
          <p>Реквизиты компании</p>
          <dl className={styles.detailList}>
            <dt>ИНН</dt>
            <dd>{company.inn}</dd>
            <dt>ОГРН</dt>
            <dd>{company.ogrn}</dd>
          </dl>
          <CompanyContactDetails />
        </div>
        <div className={styles.technicalCard}>
          <h2>Есть техническое задание?</h2>
          <p>Чертёж или спецификацию можно прикрепить к запросу.</p>
          <RequestButton mode="drawing" variant="secondary" fullWidth>
            Отправить чертёж
          </RequestButton>
        </div>
      </div>
    </div>
  );
}
