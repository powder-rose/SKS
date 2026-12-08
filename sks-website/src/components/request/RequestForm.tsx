import { useId, useRef, useState, type FormEvent } from 'react';
import {
  initialRequest,
  validateRequest,
  type DirectionId,
  type FieldErrors,
  type RequestFields as Fields,
  type RequestMode,
} from '../../../shared/request';
import { pages } from '../../app/routes';
import { ActionButton } from '../ui/Button';
import { AttachmentPicker } from './AttachmentPicker';
import { RequestFields } from './RequestFields';
import { submitRequest } from './request-client';
import styles from './RequestForm.module.css';

interface Props {
  mode: RequestMode;
  direction?: DirectionId;
  layout?: 'inline' | 'dialog';
}

const submitLabels: Record<RequestMode, string> = {
  quote: 'Отправить запрос',
  callback: 'Заказать звонок',
  drawing: 'Отправить чертёж',
};

export function RequestForm({ mode, direction, layout = 'dialog' }: Props) {
  const [fields, setFields] = useState<Fields>(() => initialRequest(mode, direction));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');
  const [message, setMessage] = useState<string>();
  const submitLock = useRef(false);
  const consentId = useId();

  function change<K extends keyof Fields>(key: K, value: Fields[K]) {
    setFields((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLock.current) return;
    const validation = validateRequest(fields, files);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;
    submitLock.current = true;
    setStatus('loading');
    setMessage(undefined);
    try {
      const result = await submitRequest(fields, files);
      if (result.ok) {
        setStatus('success');
      } else {
        setErrors(result.fieldErrors ?? {});
        setMessage(result.message);
        setStatus('error');
      }
    } finally {
      submitLock.current = false;
    }
  }

  function reset() {
    setFields(initialRequest(mode, direction));
    setFiles([]);
    setErrors({});
    setMessage(undefined);
    setStatus('idle');
  }

  if (status === 'success')
    return (
      <div className={`${styles.notice} ${styles.success}`} role="status">
        <h3>✓ Запрос отправлен</h3>
        <p>Мы свяжемся с вами по указанным контактам.</p>
        <ActionButton variant="text" arrow={false} onClick={reset}>
          Новый запрос
        </ActionButton>
      </div>
    );

  return (
    <form className={styles.form} method="post" noValidate onSubmit={handleSubmit}>
      <fieldset disabled={status === 'loading'} className={styles.formFields}>
        <legend className="visually-hidden">Данные запроса</legend>
        <RequestFields fields={fields} errors={errors} onChange={change} layout={layout} />
        {mode !== 'callback' && (
          <AttachmentPicker
            files={files}
            required={mode === 'drawing'}
            error={errors.files}
            onChange={(next) => {
              setFiles(next);
              setErrors((previous) => ({ ...previous, files: undefined }));
            }}
          />
        )}
        <div className={styles.consent}>
          <input
            id={consentId}
            type="checkbox"
            name="consent"
            checked={fields.consent}
            onChange={(event) => change('consent', event.target.checked)}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? `${consentId}-error` : undefined}
            required
          />
          <label htmlFor={consentId}>
            Даю{' '}
            <a href={pages.consent.path} target="_blank" rel="noopener noreferrer">
              согласие на обработку персональных данных
            </a>
          </label>
          <p className={styles.privacyNotice}>
            <a href={pages.privacy.path} target="_blank" rel="noopener noreferrer">
              Политика обработки персональных данных
            </a>
          </p>
        </div>
        {errors.consent && (
          <p id={`${consentId}-error`} className={styles.fieldError}>
            {errors.consent}
          </p>
        )}
      </fieldset>
      {status === 'error' && (
        <div role="alert" className={`${styles.notice} ${styles.failure}`}>
          <h3>Не удалось отправить запрос</h3>
          <p>
            {message ||
              'Ваши данные сохранены в форме. Проверьте подключение и повторите отправку.'}
          </p>
        </div>
      )}
      <ActionButton type="submit" fullWidth loading={status === 'loading'}>
        {status === 'error' ? 'Повторить отправку' : submitLabels[mode]}
      </ActionButton>
    </form>
  );
}
