import type { DirectionId, FieldErrors, RequestFields as Fields } from '../../../shared/request';
import { products } from '../../content/products';
import { Field } from './Field';
import styles from './RequestForm.module.css';

interface TextInputProps {
  field: 'organization' | 'name' | 'phone' | 'email';
  label: string;
  placeholder: string;
  autoComplete: string;
  type?: 'text' | 'tel' | 'email';
  maxLength: number;
  fields: Fields;
  errors: FieldErrors;
  onChange: <K extends keyof Fields>(key: K, value: Fields[K]) => void;
}

function TextInput({
  field,
  fields,
  errors,
  label,
  placeholder,
  autoComplete,
  type = 'text',
  maxLength,
  onChange,
}: TextInputProps) {
  return (
    <Field label={label} error={errors[field]}>
      {(id, errorId) => (
        <input
          id={id}
          name={field}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={fields[field]}
          onChange={(event) => onChange(field, event.target.value)}
          maxLength={maxLength}
          aria-invalid={Boolean(errorId)}
          aria-describedby={errorId}
          required={field === 'phone' && fields.mode === 'callback'}
        />
      )}
    </Field>
  );
}

interface Props {
  fields: Fields;
  errors: FieldErrors;
  onChange: TextInputProps['onChange'];
  layout: 'inline' | 'dialog';
}

export function RequestFields({ fields, errors, onChange, layout }: Props) {
  const quote = fields.mode === 'quote';
  const callback = fields.mode === 'callback';
  const common = { fields, errors, onChange };

  return (
    <>
      {quote && (
        <TextInput
          {...common}
          field="organization"
          label="Организация"
          autoComplete="organization"
          placeholder="Название компании"
          maxLength={200}
        />
      )}
      <TextInput
        {...common}
        field="name"
        label={callback ? 'Имя' : 'Контактное лицо'}
        autoComplete="name"
        placeholder="Как к вам обращаться"
        maxLength={120}
      />
      <div className={quote && layout === 'inline' ? styles.contactRow : styles.contactStack}>
        <TextInput
          {...common}
          field="phone"
          label={callback ? 'Телефон *' : 'Телефон'}
          type="tel"
          autoComplete="tel"
          placeholder="+7 (___) ___-__-__"
          maxLength={40}
        />
        {!callback && (
          <TextInput
            {...common}
            field="email"
            label="E-mail"
            type="email"
            autoComplete="email"
            placeholder="name@company.ru"
            maxLength={254}
          />
        )}
      </div>
      {quote && layout === 'inline' && (
        <p className={styles.fieldHint}>Укажите телефон или e-mail — хотя бы один контакт.</p>
      )}
      {quote && (
        <Field label="Направление продукции" error={errors.direction}>
          {(id, errorId) => (
            <select
              id={id}
              name="direction"
              value={fields.direction}
              onChange={(event) => onChange('direction', event.target.value as DirectionId | '')}
              aria-invalid={Boolean(errorId)}
              aria-describedby={errorId}
            >
              <option value="">Выберите направление</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.title}
                </option>
              ))}
            </select>
          )}
        </Field>
      )}
      {!callback && (
        <Field label={quote ? 'Ваш запрос' : 'Описание задачи'} error={errors.message}>
          {(id, errorId) => (
            <textarea
              id={id}
              name="message"
              rows={3}
              value={fields.message}
              maxLength={4000}
              onChange={(event) => onChange('message', event.target.value)}
              placeholder={
                quote
                  ? 'Продукция, количество и требования'
                  : 'Какая деталь нужна и в каком количестве'
              }
              aria-invalid={Boolean(errorId)}
              aria-describedby={errorId}
            />
          )}
        </Field>
      )}
    </>
  );
}
