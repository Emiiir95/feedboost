import { describe, it, expect, beforeEach, vi } from 'vitest';

import { registerShutdownCallback, runShutdownCallbacks } from './shutdownRegistry';

describe('shutdownRegistry', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should run registered callback on shutdown', async () => {
    const callback = vi.fn().mockResolvedValue(undefined);

    registerShutdownCallback('test-service', callback);
    await runShutdownCallbacks();

    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('should run multiple callbacks in order', async () => {
    const order: string[] = [];
    const callback1 = vi.fn().mockImplementation(async () => {
      order.push('first');
      return Promise.resolve();
    });
    const callback2 = vi.fn().mockImplementation(async () => {
      order.push('second');
      return Promise.resolve();
    });

    registerShutdownCallback('service-1', callback1);
    registerShutdownCallback('service-2', callback2);
    await runShutdownCallbacks();

    expect(order).toEqual(['first', 'second']);
  });

  it('should call onError handler when callback fails', async () => {
    const error = new Error('Service failed to stop');
    const failingCallback = vi.fn().mockRejectedValue(error);
    const onError = vi.fn();

    registerShutdownCallback('failing-service', failingCallback);
    await runShutdownCallbacks(onError);

    expect(onError).toHaveBeenCalledWith('failing-service', error);
  });

  it('should continue running other callbacks when one fails', async () => {
    const callback1 = vi.fn().mockRejectedValue(new Error('fail'));
    const callback2 = vi.fn().mockResolvedValue(undefined);
    const onError = vi.fn();

    registerShutdownCallback('failing', callback1);
    registerShutdownCallback('working', callback2);
    await runShutdownCallbacks(onError);

    expect(callback1).toHaveBeenCalled();
    expect(callback2).toHaveBeenCalled();
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('should clear callbacks after running', async () => {
    const callback = vi.fn().mockResolvedValue(undefined);

    registerShutdownCallback('once', callback);
    await runShutdownCallbacks();
    await runShutdownCallbacks();

    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('should override callback with same name', async () => {
    const callback1 = vi.fn().mockResolvedValue(undefined);
    const callback2 = vi.fn().mockResolvedValue(undefined);

    registerShutdownCallback('same-name', callback1);
    registerShutdownCallback('same-name', callback2);
    await runShutdownCallbacks();

    expect(callback1).not.toHaveBeenCalled();
    expect(callback2).toHaveBeenCalledTimes(1);
  });
});
