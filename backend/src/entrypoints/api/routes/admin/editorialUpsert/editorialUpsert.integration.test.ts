/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { describe, expect, it } from 'vitest';

import { UpsertEditorialMode } from '@/application/useCases/editorial/upsertEditorial/upsertEditorial.useCase.interface';
import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { AppSuccessCodes } from '@/application/success/app.success.codes';
import { generateAccessToken } from '@/configuration/tests/helpers/auth/auth.helper';
import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { editorialFactory } from '@/domain/entities/editorial/editorial.factory';
import { userFactory } from '@/domain/entities/user/user.factory';

describe('Editorial Upsert Admin API', () => {
  it('should insert new editorial', async () => {
    // Create admin user
    const adminUser = userFactory({ role: RoleType.ADMIN });
    await testDbService.persistUser(adminUser);
    const token = await generateAccessToken({ userId: adminUser.id });

    // Test data
    const editorial = editorialFactory({
      page: 'home',
      lang: 'fr',
      keys: {
        pageTitle: 'Test Editorial',
        pageSubtitle: 'Test Subtitle',
        pageDescription: 'Test Description',
        carouselImages: ['https://example.com/image1.jpg'],
        email: 'contact@example.com',
        address: '123 Test Street',
        phone: '+33123456789',
      },
    });

    // Create editorial
    const response = await app.request('/api/admin/editorial', {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(editorial),
    });

    expect(response.status).toBe(200);

    // fetch from db
    const editorialFromDb = await testDbService.getEditorialByPageAndLang('home', 'fr');
    expect(editorialFromDb).toBeDefined();
    expect(editorialFromDb!.lang).toBe('fr');
    expect(editorialFromDb!.page).toBe('home');

    // Gérer la sérialisation JSON pour carouselImages
    const expectedKeys = { ...editorial.keys };
    if (typeof editorialFromDb!.keys.carouselImages === 'string') {
      expectedKeys.carouselImages = `{${JSON.stringify(editorial.keys.carouselImages?.[0])}}`;
    }
    expect(editorialFromDb!.keys).toEqual(expectedKeys);
  });

  it('should update existing editorial', async () => {
    // Create admin user
    const adminUser = userFactory({ role: RoleType.ADMIN });
    await testDbService.persistUser(adminUser);
    const token = await generateAccessToken({ userId: adminUser.id });

    // Initial editorial data
    const initialEditorial = editorialFactory({
      page: 'home',
      lang: 'en',
      keys: {
        pageTitle: 'Initial Title',
        pageSubtitle: 'Initial Subtitle',
        email: 'initial@example.com',
        address: '123 Initial Street',
        phone: '+33111111111',
      },
    });

    await testDbService.persistEditorial(initialEditorial);

    // Create initial editorial
    await app.request('/api/admin/editorial', {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(initialEditorial),
    });

    // Update data
    const updateData = {
      page: 'home',
      lang: 'en',
      keys: {
        pageTitle: 'Updated Title',
        pageSubtitle: 'Updated Subtitle',
        pageDescription: 'New description',
        email: 'updated@example.com',
        address: '456 Updated Street',
        phone: '+33987654321',
        missionDescription: 'Updated mission',
        engagementDescription: 'Updated engagement',
      },
      mode: UpsertEditorialMode.COMPLETE,
    };

    // Update editorial
    const response = await app.request('/api/admin/editorial', {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.code).toBe(AppSuccessCodes.ENTITY_UPDATED);
  });
});
