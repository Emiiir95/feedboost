export enum BlogpostStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
}

export interface BlogpostInterface {
  id: string;
  slug: string;
  title: string;
  extract: string;
  content: string;
  status: BlogpostStatus;
  imageUrl: string | null;
  videoUrl: string | null;
  tags: string[];
  lang: string;
  createdAt: Date;
  updatedAt: Date;
}
