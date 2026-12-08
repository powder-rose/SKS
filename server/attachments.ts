import { fileExtension } from '../shared/request.ts';

const zipSignature = Buffer.from([0x50, 0x4b, 0x03, 0x04]);
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export function matchesFileFormat(name: string, content: Buffer): boolean {
  switch (fileExtension(name)) {
    case 'pdf':
      return content.subarray(0, 5).toString('ascii') === '%PDF-';
    case 'jpg':
    case 'jpeg':
      return content.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
    case 'png':
      return content.subarray(0, 8).equals(pngSignature);
    case 'docx':
    case 'xlsx':
      return content.subarray(0, 4).equals(zipSignature);
    case 'dwg':
      return /^AC10\d{2}/.test(content.subarray(0, 6).toString('ascii'));
    case 'dxf': {
      const header = content.subarray(0, 8192).toString('utf8');
      return (
        header.startsWith('AutoCAD Binary DXF') ||
        /(?:^|\r?\n)\s*0\s*\r?\n\s*SECTION\b/i.test(header)
      );
    }
    default:
      return false;
  }
}
