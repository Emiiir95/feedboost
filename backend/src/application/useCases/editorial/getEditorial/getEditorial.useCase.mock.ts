import { vi, Mocked } from 'vitest';

import { AppErrorCodes } from '@/application/errors/app.error.interface';

import { AppError } from '@/application/errors/app.error';

import { GetEditorialUseCaseInterface } from './getEditorial.useCase.interface';

export const getGetEditorialUseCaseMock = (): Mocked<GetEditorialUseCaseInterface> => ({
  execute: vi.fn().mockImplementation((lang: string, domain: string) => {
    if (lang === 'nonexistent' || lang === 'not-found') {
      return Promise.reject(
        new AppError({
          code: AppErrorCodes.NOT_FOUND_EDITORIAL,
          message: 'Editorial not found',
        }),
      );
    }

    return Promise.resolve({
      lang: lang || 'fr',
      domain: domain || 'test.com',
      keys: {
        title: 'Mock Editorial Title',
        subtitle: 'Mock Editorial Subtitle',
        description: 'Mock Editorial Description',
        aboveTitle: 'Mock Above Title',
        carouselImages: ['https://example.com/image1.jpg'],
        email: 'contact@example.com',
        address: '123 Mock Street, Paris',
        phone: '+331234567890',
        numberOfStudentsSupported: 1000,
        numberOfSacrificeLastYear: 500,
        numberOfPeopleHelpedRamadanLastYear: 2000,
        numberOfActiveCountries: 10,
        missionDescription: 'Our mission is to help people',
        engagementDescription: 'We are committed to helping others',
        aboutUsTitle: 'About Us',
        aboutUsDescription: 'We are a humanitarian organization',
        aboutUsSupportedStudentsDescription: 'We help students succeed',
        aboutUsActiveCountriesDescription: 'We operate in many countries',
        volunteerCatchphraseTitle: 'Join Us',
        volunteerCatchphraseDescription: 'Become a volunteer',
        volunteerBenefits: ['Make a difference', 'Learn new skills'],
        volunteerNeedsTitle: 'We Need',
        volunteerNeedsDescription: 'We need your help',
        volunteerNeeds: ['Coordinators', 'Translators'],
      },
    });
  }),
});
