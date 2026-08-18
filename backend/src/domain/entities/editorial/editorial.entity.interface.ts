export interface EditorialInterface {
  page: string;
  lang: string;
  keys: Record<string, string | string[] | null>;
  createdAt: Date;
  updatedAt: Date;
}
