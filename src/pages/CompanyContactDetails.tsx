import { company } from '../content/company';
import styles from './InnerPages.module.css';

export function CompanyContactDetails() {
  return (
    <dl className={styles.detailList}>
      <dt>Адрес</dt>
      <dd>{company.contactAddress}</dd>
      <dt>Время работы</dt>
      <dd>
        <ul>
          {company.workingHours.map((hours) => (
            <li key={hours}>{hours}</li>
          ))}
        </ul>
      </dd>
    </dl>
  );
}
