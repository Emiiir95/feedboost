import { tmpdir } from 'os';
import { join } from 'path';

export function getTempFilePath(filename: string): string {
  return join(tmpdir(), filename);
}
