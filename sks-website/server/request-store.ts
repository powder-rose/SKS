import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileExtension, type RequestFields } from '../shared/request.ts';

export interface UploadedFile {
  name: string;
  content: Buffer;
}

export async function storeRequest(
  dataDirectory: string,
  fields: RequestFields,
  files: UploadedFile[],
): Promise<string> {
  const root = join(dataDirectory, 'requests');
  await mkdir(root, { recursive: true, mode: 0o700 });
  const id = randomUUID();
  const pending = await mkdtemp(join(root, '.pending-'));

  try {
    const attachments = [];
    for (const file of files) {
      const storedName = `${randomUUID()}.${fileExtension(file.name)}`;
      await writeFile(join(pending, storedName), file.content, { flag: 'wx', mode: 0o600 });
      attachments.push({ originalName: file.name, storedName, size: file.content.length });
    }
    await writeFile(
      join(pending, 'request.json'),
      JSON.stringify({ id, receivedAt: new Date().toISOString(), ...fields, attachments }, null, 2),
      { flag: 'wx', mode: 0o600 },
    );
    await rename(pending, join(root, id));
    return id;
  } catch (error) {
    await rm(pending, { recursive: true, force: true });
    throw error;
  }
}
