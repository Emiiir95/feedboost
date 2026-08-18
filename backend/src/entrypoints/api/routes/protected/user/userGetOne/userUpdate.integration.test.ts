/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { describe, expect, it } from 'vitest';

import { generateAccessToken } from '@/configuration/tests/helpers/auth/auth.helper';
import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { userFactory } from '@/domain/entities/user/user.factory';

describe('User GetOne Protected API', () => {
  it('should return current user profile when authenticated', async () => {
    const user = userFactory({
      firstName: 'John',
      lastName: 'Doe',
      phoneNumber: '+33612345678',
      billingCity: 'Paris',
    });
    await testDbService.persistUser(user);

    const token = await generateAccessToken({ userId: user.id });

    const response = await app.request('/api/protected/user/me', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      billingCity: user.billingCity,
    });
  });
});
