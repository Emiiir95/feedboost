import { describe, expect, it } from 'vitest';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { generateAccessToken } from '@/configuration/tests/helpers/auth/auth.helper';
import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { pictureFactory } from '@/domain/entities/picture/picture.factory';
import { userFactory } from '@/domain/entities/user/user.factory';

describe('Media get all', () => {
  it('should get all media', async () => {
    const user = userFactory({ role: RoleType.ADMIN });
    await testDbService.persistUser(user);
    const token = await generateAccessToken({ userId: user.id });

    const picture = pictureFactory({ isPublicMedia: true });
    await testDbService.persistPicture(picture);

    const response = await app.request(`/api/editor/media`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      pictures: [
        {
          id: picture.id,
          url: picture.url,
          filename: picture.filename,
          mimeType: picture.mimeType,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          createdAt: expect.any(String),
        },
      ],
    });
  });
});
