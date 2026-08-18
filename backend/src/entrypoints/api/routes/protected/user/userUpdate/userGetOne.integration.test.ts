/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { describe, expect, it } from 'vitest';

import { generateAccessToken } from '@/configuration/tests/helpers/auth/auth.helper';
import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { userFactory } from '@/domain/entities/user/user.factory';

describe('User Update Protected API', () => {
  it('should update current user profile', async () => {
    const user = userFactory({
      firstName: 'John',
      lastName: 'Doe',
      phoneNumber: '+33612345678',
      billingCity: 'Paris',
    });
    await testDbService.persistUser(user);

    const token = await generateAccessToken({ userId: user.id });

    const updatePayload = {
      firstName: 'Jane',
      phoneNumber: '+33600000000',
      billingCity: 'Lyon',
    };

    const response = await app.request('/api/protected/user/me', {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updatePayload),
    });

    expect(response.status).toBe(200);

    const updatedUser = await testDbService.getUser(user.id);
    expect(updatedUser).toMatchObject({
      firstName: updatePayload.firstName,
      phoneNumber: updatePayload.phoneNumber,
      billingCity: updatePayload.billingCity,
    });
  });
});
