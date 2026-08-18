import { z } from 'zod';

import { PictureInterface } from '@/domain/entities/picture/picture.entity.interface';

const PublicPictureSchemaParser = z.object({
  id: z.string().uuid(),
  url: z.string().url(),
  filename: z.string(),
  mimeType: z.string(),
  createdAt: z.string().datetime(),
});

export type PublicPicture = z.infer<typeof PublicPictureSchemaParser>;
export { PublicPictureSchemaParser };

export class PictureSerializer {
  static serialize(picture: PictureInterface): PublicPicture {
    const serializedPicture = {
      id: picture.id,
      url: picture.url,
      filename: picture.filename,
      mimeType: picture.mimeType,
      createdAt: picture.createdAt.toISOString(),
    };

    return PublicPictureSchemaParser.parse(serializedPicture);
  }
}
