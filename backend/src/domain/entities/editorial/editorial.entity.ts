import { EditorialInterface } from './editorial.entity.interface';

export class Editorial implements EditorialInterface {
  constructor(
    public page: string,
    public lang: string,
    public keys: Record<string, string>,
    public createdAt: Date,
    public updatedAt: Date,
  ) {}
}
