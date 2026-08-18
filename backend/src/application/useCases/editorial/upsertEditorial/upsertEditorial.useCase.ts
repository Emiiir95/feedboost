import { inject, injectable } from 'inversify';

import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { EditorialRepositoryInterface } from '@/domain/interfaces/repositories/editorial.repository.interface';

import { TYPES } from '@/configuration/di/types';

import {
  UpsertEditorialMode,
  UpsertEditorialUseCaseInterface,
  UpsertEditorialUseCaseOptions,
} from './upsertEditorial.useCase.interface';

@injectable()
export class UpsertEditorialUseCase implements UpsertEditorialUseCaseInterface {
  constructor(
    @inject(TYPES.EditorialRepository)
    private editorialRepository: EditorialRepositoryInterface,
    @inject(TYPES.Logger) private loggerService: LoggerInterface,
  ) {}

  async execute(options: UpsertEditorialUseCaseOptions): Promise<void> {
    const { page, lang, keys, mode } = options;
    let keysToSave = keys;

    if (mode === UpsertEditorialMode.COMPLETE) {
      const existing = await this.editorialRepository.findBy({ lang, page });
      if (existing && existing.keys) {
        keysToSave = { ...existing.keys, ...keys };
      }
    }

    await this.editorialRepository.insertOrUpdate({ page, lang, keys: keysToSave });

    this.loggerService.debug('Editorial upserted', { lang, page });
  }
}
