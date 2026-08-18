import { describe, expect, it } from 'vitest';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { generateAccessToken } from '@/configuration/tests/helpers/auth/auth.helper';
import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { userFactory } from '@/domain/entities/user/user.factory';

describe('Media create', () => {
  it('should create a media', async () => {
    const user = userFactory({ role: RoleType.ADMIN });
    await testDbService.persistUser(user);
    const token = await generateAccessToken({ userId: user.id });

    const imageBuffer = Buffer.from('fake image data');
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore - File is not a valid type
    const imageFile = new File([imageBuffer], 'test-image.jpg', { type: 'image/jpeg' });

    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await app.request(`/api/editor/media`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
    expect(response.status).toBe(201);
  });
});
