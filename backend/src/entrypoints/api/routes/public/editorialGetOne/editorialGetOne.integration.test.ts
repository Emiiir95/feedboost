import { describe, expect, it } from 'vitest';

import { EditorialInterface } from '@/domain/entities/editorial/editorial.entity.interface';

import { testDbService, app } from '@/configuration/tests/vitest.containers.setup';
import { editorialFactory } from '@/domain/entities/editorial/editorial.factory';

interface EditorialResponseInterface {
  editorial: EditorialInterface;
}

describe('Public Editorial Get One API - Integration', () => {
  it('should create and retrieve an editorial with all its content', async () => {
    // Arrange: Create a complete editorial in DB
    const editorial = editorialFactory({
      lang: 'fr',
      page: 'home',
      keys: {
        title: 'Bienvenue sur MasjidBox',
        subtitle: 'Votre plateforme de dons en ligne',
        description: 'Faites un don en toute confiance',
        contactEmail: 'contact@masjidbox.com',
        address: '123 Rue de la Mosquée, Paris',
        phone: '+33123456789',
        benefits: ['Transparence', 'Sécurité', 'Impact'],
        features: ['Don en ligne', 'Suivi des projets', 'Reçu fiscal'],
      },
    });
    await testDbService.persistEditorial(editorial);

    // Act: Retrieve the editorial through the API
    const response = await app.request('/api/public/editorial?lang=fr&page=home', {
      method: 'GET',
    });

    // Assert: Verify the complete response
    expect(response.status).toBe(200);
    const data = (await response.json()) as EditorialResponseInterface;
    expect(data).toHaveProperty('editorial');
    expect(data.editorial).toMatchObject({
      lang: 'fr',
      page: 'home',
      keys: {
        title: 'Bienvenue sur MasjidBox',
        subtitle: 'Votre plateforme de dons en ligne',
        description: 'Faites un don en toute confiance',
        contactEmail: 'contact@masjidbox.com',
        address: '123 Rue de la Mosquée, Paris',
        phone: '+33123456789',
        benefits: ['Transparence', 'Sécurité', 'Impact'],
        features: ['Don en ligne', 'Suivi des projets', 'Reçu fiscal'],
      },
    });
  });
});
