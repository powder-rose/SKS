export const REQUEST_MODES = ['quote', 'callback', 'drawing'] as const;
export type RequestMode = (typeof REQUEST_MODES)[number];

export const DIRECTION_IDS = ['fittings', 'pipes', 'flanges', 'drawings'] as const;
export type DirectionId = (typeof DIRECTION_IDS)[number];

export const MAX_FILES = 5;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_TOTAL_FILE_BYTES = 25 * 1024 * 1024;
export const MAX_REQUEST_BYTES = MAX_TOTAL_FILE_BYTES + 512 * 1024;
export const ALLOWED_EXTENSIONS = [
  'pdf',
  'dwg',
  'dxf',
  'jpg',
  'jpeg',
  'png',
  'docx',
  'xlsx',
] as const;
export const FILE_ACCEPT = ALLOWED_EXTENSIONS.map((extension) => `.${extension}`).join(',');

export interface RequestFields {
  mode: RequestMode;
  organization: string;
  name: string;
  phone: string;
  email: string;
  direction: DirectionId | '';
  message: string;
  consent: boolean;
}

export interface AttachmentInfo {
  name: string;
  size: number;
}

export type FieldErrors = Partial<Record<keyof RequestFields | 'files', string>>;

export function initialRequest(mode: RequestMode, direction: DirectionId | '' = ''): RequestFields {
  return {
    mode,
    organization: '',
    name: '',
    phone: '',
    email: '',
    direction,
    message: '',
    consent: false,
  };
}

export function fileExtension(name: string): string {
  return name.split('.').pop()?.toLowerCase() ?? '';
}

export function validateAttachments(files: readonly AttachmentInfo[]): string | undefined {
  if (files.length > MAX_FILES) return 'Можно прикрепить не более 5 файлов.';

  for (const file of files) {
    if (
      !file.name.includes('.') ||
      !ALLOWED_EXTENSIONS.some((extension) => extension === fileExtension(file.name))
    ) {
      return 'Допустимые форматы: PDF, DWG, DXF, JPG, PNG, DOCX, XLSX.';
    }
    if (file.size <= 0) return 'Один из файлов пуст.';
    if (file.size > MAX_FILE_BYTES) return 'Размер каждого файла не должен превышать 10 МБ.';
  }

  if (files.reduce((sum, file) => sum + file.size, 0) > MAX_TOTAL_FILE_BYTES) {
    return 'Суммарный размер файлов не должен превышать 25 МБ.';
  }
}

export function validateRequest(
  fields: RequestFields,
  files: readonly AttachmentInfo[],
): FieldErrors {
  const errors: FieldErrors = {};
  const phone = fields.phone.trim();
  const email = fields.email.trim();

  if (!REQUEST_MODES.includes(fields.mode)) errors.mode = 'Неизвестный тип запроса.';
  if (fields.organization.length > 200) errors.organization = 'Не более 200 символов.';
  if (fields.name.length > 120) errors.name = 'Не более 120 символов.';
  if (fields.message.length > 4000) errors.message = 'Не более 4000 символов.';

  if (
    phone &&
    (!/^[+\d ()-]+$/.test(phone) ||
      phone.replace(/\D/g, '').length < 10 ||
      phone.replace(/\D/g, '').length > 15 ||
      phone.length > 40)
  ) {
    errors.phone = 'Введите корректный телефон.';
  }
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    errors.email = 'Введите корректный e-mail.';
  }
  if (!phone && (fields.mode === 'callback' || !email)) {
    errors.phone = fields.mode === 'callback' ? 'Укажите телефон.' : 'Укажите телефон или e-mail.';
  }
  if (fields.direction && !DIRECTION_IDS.includes(fields.direction))
    errors.direction = 'Выберите направление из списка.';
  if (!fields.consent) errors.consent = 'Необходимо дать согласие на обработку данных.';

  const attachmentError = validateAttachments(files);
  if (attachmentError) errors.files = attachmentError;
  if (fields.mode === 'drawing' && files.length === 0)
    errors.files = 'Прикрепите чертёж или спецификацию.';
  if (fields.mode === 'callback' && files.length > 0)
    errors.files = 'Для обратного звонка файлы не требуются.';

  return errors;
}
