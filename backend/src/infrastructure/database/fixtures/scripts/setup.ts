/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable no-console */

/**
 * Fixtures Setup Script
 *
 * ℹ️ NOTE: This script uses console.log instead of Logger
 *
 * Reason: This is a standalone CLI script executed with `pnpm fixtures:load`
 * without the full application context (no HTTP server, no DI container lifecycle).
 *
 * console.log is ACCEPTABLE for:
 * - CLI scripts executed standalone (not part of main app)
 * - Human-readable formatted output (emojis, progress indicators)
 * - Scripts without application context (bootstrap scripts)
 *
 * This is a documented exception to the "no console.log" rule.
 */

import 'reflect-metadata';
import 'dotenv/config';
import { resolve } from 'path';

import { Builder, fixturesIterator, Loader, Parser, Resolver } from 'typeorm-fixtures-cli/dist';

import { EnvConfigInterface } from '@/domain/interfaces/adapters/envConfig.interface';
import { ClientDatabaseInterface } from '@/infrastructure/database/clientDatabase/clientDatabase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';

const setupFixtures = async () => {
  console.log('🚀 Starting fixtures setup...');

  let clientDatabase: ClientDatabaseInterface | undefined = undefined;

  try {
    // 1. Initialiser la base de données
    console.log('🔧 Connecting to database...');
    const envConfig = mainContainer.get<EnvConfigInterface>(TYPES.EnvConfig);
    clientDatabase = mainContainer.get<ClientDatabaseInterface>(TYPES.ClientDatabase);
    await clientDatabase.connect(envConfig.dbUrl);

    // 2. Récupérer le DataSource TypeORM
    const dataSource = clientDatabase.getDataSource();
    if (!dataSource.isInitialized) {
      throw new Error('DataSource is not initialized');
    }

    // 3. Charger les fixtures depuis le dossier parent
    const fixturesPath = resolve(__dirname, '../');
    console.log(`📁 Loading fixtures from: ${fixturesPath}`);

    const loader = new Loader();
    loader.load(fixturesPath);

    const resolver = new Resolver();
    const fixtures = resolver.resolve(loader.fixtureConfigs);
    const builder = new Builder(dataSource, new Parser(), false);

    // 4. Définir l'ordre de chargement des fixtures pour respecter les dépendances
    const fixtureOrder = ['user'];

    // 5. Créer et sauvegarder les fixtures dans l'ordre défini
    let count = 0;
    const fixturesMap = new Map();

    // Organiser les fixtures par nom d'entité
    for (const fixture of fixturesIterator(fixtures)) {
      if (!fixturesMap.has(fixture.entity)) {
        fixturesMap.set(fixture.entity, []);
      }
      fixturesMap.get(fixture.entity).push(fixture);
    }

    // Charger les fixtures dans l'ordre défini
    for (const entityName of fixtureOrder) {
      const entityFixtures = fixturesMap.get(entityName);
      if (entityFixtures) {
        for (const fixture of entityFixtures) {
          const entity = await builder.build(fixture);
          await dataSource.getRepository(fixture.entity).save(entity);
          count++;
          console.log(`  ✓ ${fixture.entity}: ${fixture.name || 'generated'}`);
        }
      }
    }

    // Charger les fixtures restantes (celles qui ne sont pas dans l'ordre défini)
    for (const [entityName, entityFixtures] of fixturesMap) {
      if (!fixtureOrder.includes(entityName)) {
        for (const fixture of entityFixtures) {
          const entity = await builder.build(fixture);
          await dataSource.getRepository(fixture.entity).save(entity);
          count++;
          console.log(`  ✓ ${fixture.entity}: ${fixture.name || 'generated'}`);
        }
      }
    }

    console.log(`✅ Successfully loaded ${count} fixtures!`);
  } catch (error) {
    console.error('❌ Error loading fixtures:', error);
    throw error;
  } finally {
    if (clientDatabase) {
      await clientDatabase.disconnect();
      console.log('🔌 Database disconnected');
    }
  }
};

// Exécuter le script
setupFixtures()
  .then(() => {
    console.log('🎉 Fixtures setup completed!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Failed to setup fixtures:', error);
    process.exit(1);
  });
