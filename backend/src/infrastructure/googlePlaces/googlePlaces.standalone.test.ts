/**
 * GooglePlacesInfrastructure - Standalone & Reusability Tests
 */

import { describe, expect, it, vi, beforeEach } from 'vitest';

import { GooglePlacesInfrastructure, GooglePlacesConfigOptions } from './googlePlaces';

class MockLogger {
  debug = vi.fn();
  info = vi.fn();
  warn = vi.fn();
  error = vi.fn();
}

vi.mock('axios');

describe('GooglePlacesInfrastructure - Standalone Usage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Standalone Instantiation', () => {
    it('should instantiate without dependency injection', () => {
      const config: GooglePlacesConfigOptions = {
        apiKey: 'test-api-key',
      };

      const places = new GooglePlacesInfrastructure(config);

      expect(places).toBeDefined();
      expect(places).toBeInstanceOf(GooglePlacesInfrastructure);
    });

    it('should work with logger', () => {
      const logger = new MockLogger();
      const config: GooglePlacesConfigOptions = {
        apiKey: 'test-key',
      };

      expect(() => new GooglePlacesInfrastructure(config, logger)).not.toThrow();
    });

    it('should work with custom timeout', () => {
      const config: GooglePlacesConfigOptions = {
        apiKey: 'test-key',
        timeout: 5000,
      };

      expect(() => new GooglePlacesInfrastructure(config)).not.toThrow();
    });
  });

  describe('Configuration Flexibility', () => {
    it('should accept minimal configuration', () => {
      const config: GooglePlacesConfigOptions = {
        apiKey: 'key',
      };

      expect(() => new GooglePlacesInfrastructure(config)).not.toThrow();
    });

    it('should accept full configuration', () => {
      const config: GooglePlacesConfigOptions = {
        apiKey: 'key',
        timeout: 15000,
      };

      expect(() => new GooglePlacesInfrastructure(config)).not.toThrow();
    });
  });

  describe('Copy-Paste Reusability', () => {
    it('should work in another project without modifications', () => {
      // ✅ Ce code peut être copié dans un autre projet tel quel
      const externalPlaces = new GooglePlacesInfrastructure({
        apiKey: process.env.GOOGLE_PLACES_API_KEY || 'test-key',
      });

      expect(externalPlaces).toBeDefined();
      expect(externalPlaces).toBeInstanceOf(GooglePlacesInfrastructure);
    });

    it('should work without logger if not needed', () => {
      const places = new GooglePlacesInfrastructure({
        apiKey: 'test-key',
      });

      expect(places).toBeDefined();
      expect(places).toBeInstanceOf(GooglePlacesInfrastructure);
    });
  });
});
