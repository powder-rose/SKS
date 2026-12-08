import { useRef, useState } from 'react';
import { FILE_ACCEPT, fileExtension, validateAttachments } from '../../../shared/request';
import styles from './RequestForm.module.css';

interface Props {
  files: File[];
  required: boolean;
  error?: string;
  onChange: (files: File[]) => void;
}

export function AttachmentPicker({ files, required, error, onChange }: Props) {
  const pickerRef = useRef<HTMLInputElement>(null);
  const [pickerError, setPickerError] = useState<string>();

  function selectFiles(selected: FileList | null) {
    if (!selected) return;
    const next = [...files, ...Array.from(selected)];
    const issue = validateAttachments(next);
    setPickerError(issue);
    if (!issue) onChange(next);
  }

  return (
    <div className={styles.attachments}>
      {required && <span className={styles.attachmentLabel}>Чертёж *</span>}
      <input
        className="visually-hidden"
        ref={pickerRef}
        type="file"
        accept={FILE_ACCEPT}
        multiple
        tabIndex={-1}
        onChange={(event) => {
          selectFiles(event.currentTarget.files);
          event.currentTarget.value = '';
        }}
        aria-label="Выбрать файлы"
      />
      {files.length > 0 && (
        <ul className={styles.fileList}>
          {files.map((file, index) => (
            <li key={`${file.name}-${file.size}-${index}`} className={styles.fileItem}>
              <span className={styles.fileBadge}>{fileExtension(file.name).toUpperCase()}</span>
              <span className={styles.fileDetails}>
                <span className={styles.fileName}>{file.name}</span>
                <span>
                  {new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format(
                    file.size / 1024 / 1024,
                  )}{' '}
                  МБ • Файл прикреплён
                </span>
              </span>
              <button
                type="button"
                className={styles.removeFile}
                aria-label={`Удалить файл ${file.name}`}
                onClick={() => {
                  setPickerError(undefined);
                  onChange(files.filter((_, currentIndex) => currentIndex !== index));
                }}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        className={styles.filePicker}
        type="button"
        onClick={() => pickerRef.current?.click()}
      >
        <span>
          <span className={styles.pickerTitle}>
            {files.length ? 'Добавить файлы' : 'Прикрепить файлы'}
          </span>
          <span className={styles.pickerHint}>PDF, DWG, DXF, JPG, PNG, DOCX, XLSX</span>
          <span className={styles.pickerHint}>До 5 файлов • 10 МБ / файл • 25 МБ всего</span>
        </span>
        <span className={styles.plus} aria-hidden="true">
          +
        </span>
      </button>
      {(pickerError || error) && (
        <p className={styles.fieldError} role="alert">
          {pickerError || error}
        </p>
      )}
    </div>
  );
}
