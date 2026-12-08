import { RequestButton } from '../../components/request/RequestButton';
import { RequestForm } from '../../components/request/RequestForm';
import styles from './Home.module.css';

export function RequestSection() {
  return (
    <section className="section section--stone" id="zapros">
      <div className={`container ${styles.requestSection}`}>
        <div className={styles.requestCopy}>
          <p className="eyebrow">Запрос на поставку</p>
          <h2>
            Запросить
            <br />
            коммерческое
            <br />
            предложение
          </h2>
          <p>
            Опишите необходимую продукцию и оставьте контакт для ответа. К запросу можно приложить
            технические файлы.
          </p>
          <div className={styles.callback}>
            <p>Удобнее обсудить по телефону?</p>
            <RequestButton mode="callback" variant="text">
              Заказать звонок
            </RequestButton>
          </div>
        </div>
        <div className={styles.inlineForm}>
          <RequestForm mode="quote" layout="inline" />
        </div>
      </div>
    </section>
  );
}
