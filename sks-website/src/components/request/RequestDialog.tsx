import { useEffect, useRef } from 'react';
import type { DirectionId, RequestMode } from '../../../shared/request';
import { RequestForm } from './RequestForm';
import styles from './RequestForm.module.css';

const copy: Record<RequestMode, { title: string; description: string }> = {
  callback: { title: 'Заказать обратный звонок', description: 'Оставьте номер — свяжемся с вами.' },
  quote: {
    title: 'Запросить предложение',
    description: 'Телефон или e-mail — один контакт обязателен.',
  },
  drawing: { title: 'Отправить чертёж', description: 'Добавьте чертёж и контакт для ответа.' },
};

export function RequestDialog({
  mode,
  direction,
  onClose,
}: {
  mode: RequestMode;
  direction?: DirectionId;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      className={styles.dialog}
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="request-dialog-heading"
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className={styles.dialogContent}>
        <button
          type="button"
          aria-label="Закрыть окно"
          className={styles.close}
          onClick={() => dialogRef.current?.close()}
        >
          ×
        </button>
        <h2 id="request-dialog-heading">{copy[mode].title}</h2>
        <p className={styles.dialogDescription}>{copy[mode].description}</p>
        <RequestForm mode={mode} direction={direction} />
      </div>
    </dialog>
  );
}
