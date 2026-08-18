import { describe, it, expect, vi, beforeEach } from 'vitest';

import { getMailSenderMock } from '@/adapters/mailSender/mailSender.mock';
import { getLoggerMock } from '@/domain/interfaces/logger/logger.mock';

import { SendContactEmailUseCase } from './sendContactEmail.useCase';

describe('SendContactEmailUseCase', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should send contact email with all fields', async () => {
    const mailSenderMock = getMailSenderMock();
    const loggerMock = getLoggerMock();

    const useCase = new SendContactEmailUseCase(mailSenderMock, loggerMock);

    await useCase.execute({
      fromName: 'John Doe',
      fromEmail: 'john@example.com',
      message: 'Hello, this is a test message',
      phone: '+1234567890',
    });

    expect(mailSenderMock.sendContactEmail).toHaveBeenCalledWith({
      fromName: 'John Doe',
      fromEmail: 'john@example.com',
      message: 'Hello, this is a test message',
      phone: '+1234567890',
    });
    expect(loggerMock.debug).toHaveBeenCalled();
  });

  it('should send contact email without phone', async () => {
    const mailSenderMock = getMailSenderMock();
    const loggerMock = getLoggerMock();

    const useCase = new SendContactEmailUseCase(mailSenderMock, loggerMock);

    await useCase.execute({
      fromName: 'Jane Doe',
      fromEmail: 'jane@example.com',
      message: 'Test message without phone',
    });

    expect(mailSenderMock.sendContactEmail).toHaveBeenCalledWith({
      fromName: 'Jane Doe',
      fromEmail: 'jane@example.com',
      message: 'Test message without phone',
      phone: undefined,
    });
  });
});
