import type { IncomingMessage, ServerResponse } from 'node:http';
import { randomUUID } from 'node:crypto';
import {
  validateRequest,
  MAX_REQUEST_BYTES,
  type DirectionId,
  type RequestFields,
  type RequestMode,
} from '../shared/request.ts';
import { matchesFileFormat } from './attachments.ts';
import { type ServerConfig } from './config.ts';
import { HttpError, readBody, sendJson } from './http.ts';
import type { DeliverRequest, UploadedFile } from './request-mail.ts';

function checkOrigin(request: IncomingMessage, config: ServerConfig) {
  const origin = request.headers.origin;
  const expected = config.siteOrigin || `http://${request.headers.host}`;
  if (request.headers['sec-fetch-site'] === 'cross-site' || (origin && origin !== expected)) {
    throw new HttpError(403, 'Запрос с этого источника не разрешён.');
  }
}

function stringField(form: FormData, key: string): string {
  const values = form.getAll(key);
  if (values.length > 1 || (values.length === 1 && typeof values[0] !== 'string')) {
    throw new HttpError(400, 'Некорректный формат данных.');
  }
  return typeof values[0] === 'string' ? values[0].trim() : '';
}

async function parseRequest(request: IncomingMessage): Promise<FormData> {
  const contentType = request.headers['content-type'];
  if (!contentType?.startsWith('multipart/form-data;'))
    throw new HttpError(415, 'Неверный формат запроса.');

  const body = await readBody(request, MAX_REQUEST_BYTES);
  try {
    return await new Request('http://localhost/', {
      method: 'POST',
      headers: { 'Content-Type': contentType },
      body: new Uint8Array(body),
    }).formData();
  } catch {
    throw new HttpError(400, 'Не удалось прочитать данные запроса.');
  }
}

async function prepareFiles(files: File[]): Promise<UploadedFile[]> {
  const result: UploadedFile[] = [];
  for (const file of files) {
    const basename = file.name.split(/[\\/]/).pop() || '';
    const name = Array.from(basename)
      .filter((character) => character.charCodeAt(0) >= 32 && character.charCodeAt(0) !== 127)
      .join('');
    if (!name || name.length > 255) throw new HttpError(422, 'Недопустимое имя файла.');
    const content = Buffer.from(await file.arrayBuffer());
    if (!matchesFileFormat(name, content))
      throw new HttpError(422, 'Формат одного из файлов не соответствует расширению.');
    result.push({ name, content });
  }
  return result;
}

export async function handleRequestSubmission(
  request: IncomingMessage,
  response: ServerResponse,
  config: ServerConfig,
  deliverRequest: DeliverRequest | undefined,
) {
  if (!deliverRequest) throw new HttpError(503, 'Приём запросов временно недоступен.');
  checkOrigin(request, config);
  const form = await parseRequest(request);
  const fields: RequestFields = {
    mode: stringField(form, 'mode') as RequestMode,
    organization: stringField(form, 'organization'),
    name: stringField(form, 'name'),
    phone: stringField(form, 'phone'),
    email: stringField(form, 'email'),
    direction: stringField(form, 'direction') as DirectionId | '',
    message: stringField(form, 'message'),
    consent: stringField(form, 'consent') === 'true',
  };
  const uploaded = form.getAll('files');
  if (!uploaded.every((file): file is File => file instanceof File))
    throw new HttpError(400, 'Некорректный формат вложений.');
  const errors = validateRequest(fields, uploaded);
  if (Object.keys(errors).length > 0) {
    sendJson(response, 422, { errors, message: 'Проверьте данные запроса.' });
    return;
  }
  const files = await prepareFiles(uploaded);
  const id = randomUUID();
  try {
    await deliverRequest({ id, receivedAt: new Date().toISOString(), fields, files });
  } catch (error) {
    if (error instanceof Error && 'responseCode' in error && error.responseCode === 552) {
      throw new HttpError(
        502,
        'Почтовый сервер отклонил письмо. Попробуйте уменьшить размер вложений или свяжитесь с нами по телефону.',
      );
    }
    throw new HttpError(
      502,
      'Почтовый сервер не подтвердил приём заявки. Повторите отправку или свяжитесь с нами по телефону.',
    );
  }
  sendJson(response, 201, { id });
}
