export enum UpsertEditorialMode {
  REPLACE = 'replace',
  COMPLETE = 'complete',
}

export interface UpsertEditorialUseCaseOptions {
  page: string;
  lang: string;
  keys: Record<string, string | string[] | null>;
  mode: UpsertEditorialMode;
}

export interface UpsertEditorialUseCaseInterface {
  execute(options: UpsertEditorialUseCaseOptions): Promise<void>;
}
