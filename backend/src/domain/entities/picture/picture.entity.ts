import { PictureInterface } from './picture.entity.interface';

export class Picture implements PictureInterface {
  constructor(
    public id: string,
    public url: string,
    public filename: string,
    public mimeType: string,
    public createdAt: Date,
    public isPublicMedia: boolean,
  ) {}
}
