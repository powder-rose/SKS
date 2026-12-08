import { RequestButton } from '../../components/request/RequestButton';
import styles from './Home.module.css';

export function DrawingCallout() {
  return (
    <section className={`container ${styles.drawingSection}`}>
      <div className={styles.drawingCallout}>
        <div className={styles.drawingVisual}>
          <img src="/images/drawing.svg" alt="" width="240" height="300" loading="lazy" />
        </div>
        <div className={styles.drawingCopy}>
          <span className={styles.drawingLabel}>По вашей документации</span>
          <h2>
            Есть чертёж
            <br />
            или спецификация?
          </h2>
          <p>
            Прикрепите технические файлы и опишите задачу.
            <br />
            Передадим запрос на рассмотрение.
          </p>
          <RequestButton mode="drawing">Отправить чертёж</RequestButton>
        </div>
      </div>
    </section>
  );
}
