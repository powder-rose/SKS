import nodemailer, { type SendMailOptions } from 'nodemailer';
import type { DirectionId, RequestFields, RequestMode } from '../shared/request.ts';
import type { SmtpConfig } from './config.ts';

export interface UploadedFile {
  name: string;
  content: Buffer;
}

export interface RequestSubmission {
  id: string;
  receivedAt: string;
  fields: RequestFields;
  files: UploadedFile[];
}

export type DeliverRequest = (submission: RequestSubmission) => Promise<void>;

const requestTitles: Record<RequestMode, string> = {
  quote: 'Запрос коммерческого предложения',
  callback: 'Запрос обратного звонка',
  drawing: 'Запрос по чертежу',
};

const directionTitles: Record<DirectionId, string> = {
  fittings: 'Соединительные детали трубопроводов',
  pipes: 'Трубная продукция',
  flanges: 'Фланцевая продукция',
  drawings: 'Детали по чертежам',
};

export function buildRequestMail(
  addresses: Pick<SmtpConfig, 'from' | 'to'>,
  { id, receivedAt, fields, files }: RequestSubmission,
): SendMailOptions {
  const title = requestTitles[fields.mode];

  return {
    from: { name: 'СКС — заявки с сайта', address: addresses.from },
    to: { name: '', address: addresses.to },
    replyTo: fields.email ? { name: '', address: fields.email } : undefined,
    subject: `${title} — СКС`,
    text: [
      title,
      `Номер заявки: ${id}`,
      `Дата получения (UTC): ${receivedAt}`,
      '',
      `Организация: ${fields.organization || '—'}`,
      `Контактное лицо: ${fields.name || '—'}`,
      `Телефон: ${fields.phone || '—'}`,
      `Электронная почта: ${fields.email || '—'}`,
      `Направление: ${fields.direction ? directionTitles[fields.direction] : '—'}`,
      `Согласие на обработку персональных данных: ${fields.consent ? 'дано' : 'не дано'}`,
      '',
      'Описание запроса:',
      fields.message || '—',
    ].join('\n'),
    attachments: files.map(({ name, content }) => ({ filename: name, content })),
    disableFileAccess: true,
    disableUrlAccess: true,
  };
}

export function createRequestMailer(config: SmtpConfig): DeliverRequest {
  const secure = config.port === 465;
  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure,
    requireTLS: !secure,
    auth: { user: config.user, pass: config.password },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });

  return async (submission) => {
    const result = await transport.sendMail(buildRequestMail(config, submission));
    if (result.accepted.length !== 1) throw new Error('SMTP did not accept the request email');
  };
}
