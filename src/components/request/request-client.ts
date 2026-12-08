import type { FieldErrors, RequestFields } from '../../../shared/request';

type SubmissionResult = { ok: true } | { ok: false; fieldErrors?: FieldErrors; message?: string };

export async function submitRequest(
  fields: RequestFields,
  files: readonly File[],
): Promise<SubmissionResult> {
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) body.set(key, String(value));
  for (const file of files) body.append('files', file);

  try {
    const response = await fetch('/api/requests', {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(90_000),
    });
    if (response.status === 201) {
      const accepted = (await response.json()) as { id?: string };
      return typeof accepted.id === 'string' && accepted.id.length > 0
        ? { ok: true }
        : { ok: false };
    }
    const result: { errors?: FieldErrors; message?: string } = await response.json();
    return { ok: false, fieldErrors: result.errors, message: result.message };
  } catch {
    return { ok: false };
  }
}
