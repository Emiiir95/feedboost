import { BlogpostInterface, BlogpostStatus } from './blogpost.entity.interface';

export class Blogpost implements BlogpostInterface {
  constructor(
    public id: string,
    public slug: string,
    public title: string,
    public extract: string,
    public content: string,
    public status: BlogpostStatus,
    public lang: string,
    public videoUrl: string | null = null,
    public createdAt: Date,

    public tags: string[] = [],
    public imageUrl: string | null,
    public updatedAt: Date,
  ) {}
}
