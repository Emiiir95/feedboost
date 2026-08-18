import { faker } from '@faker-js/faker';
import { describe, it, expect, beforeAll } from 'vitest';

import { PictureRepositoryInterface } from '@/domain/interfaces/repositories/picture.repository.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { testDbService } from '@/configuration/tests/vitest.containers.setup';
import { pictureFactory } from '@/domain/entities/picture/picture.factory';

describe('PictureRepository', () => {
  let pictureRepository: PictureRepositoryInterface;
  beforeAll(() => {
    pictureRepository = mainContainer.get<PictureRepositoryInterface>(TYPES.PictureRepository);
  });

  describe('create', () => {
    it('should create a picture successfully', async () => {
      const pictureData = {
        id: faker.string.uuid(),
        url: 'https://example.com/image.jpg',
        filename: 'image.jpg',
        mimeType: 'image/jpeg',
        isPublicMedia: false,
      };

      await pictureRepository.create(pictureData);

      const dbPicture = await testDbService.getPicture(pictureData.id);

      expect(dbPicture).toBeDefined();
      expect(dbPicture?.url).toBe(pictureData.url);
    });
  });

  describe('findById', () => {
    it('should find picture by id successfully', async () => {
      const picture = pictureFactory();
      await testDbService.persistPicture(picture);

      const result = await pictureRepository.findById(picture.id);

      expect(result).toEqual(picture);
    });

    it('should return null when picture not found', async () => {
      const pictureId = faker.string.uuid();

      const result = await pictureRepository.findById(pictureId);

      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should find all pictures successfully', async () => {
      const pictures = [
        pictureFactory({ isPublicMedia: true }),
        pictureFactory({ isPublicMedia: false }),
        pictureFactory({ isPublicMedia: true }),
      ];
      await testDbService.persistPicture(pictures[0]);
      await testDbService.persistPicture(pictures[1]);
      await testDbService.persistPicture(pictures[2]);

      const result = await pictureRepository.findAll({ isPublicMedia: true });

      expect(result).toEqual(pictures.filter((picture) => picture.isPublicMedia));
    });

    it('should find all pictures successfully', async () => {
      const pictures = [
        pictureFactory({ isPublicMedia: true }),
        pictureFactory({ isPublicMedia: false }),
        pictureFactory({ isPublicMedia: true }),
      ];
      await testDbService.persistPicture(pictures[0]);
      await testDbService.persistPicture(pictures[1]);
      await testDbService.persistPicture(pictures[2]);

      const result = await pictureRepository.findAll({});

      expect(result).toEqual(pictures);
    });

    it('should find empty array when no pictures are found', async () => {
      const result = await pictureRepository.findAll({});

      expect(result).toEqual([]);
    });
  });

  describe('delete', () => {
    it('should delete a picture successfully', async () => {
      const picture = pictureFactory();
      await testDbService.persistPicture(picture);

      await pictureRepository.delete(picture.id);
    });
  });
});
