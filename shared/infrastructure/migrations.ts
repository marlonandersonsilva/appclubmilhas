import { Pool, PoolClient } from 'pg';
import { promises as fs } from 'fs';
import { join, basename } from 'path';
import pino from 'pino';

const logger = pino();

interface Migration {
  name: string;
  up: (client: PoolClient) => Promise<void>;
  down: (client: PoolClient) => Promise<void>;
}

interface MigrationRecord {
  name: string;
  executed_at: Date;
}

export class MigrationManager {
  private pool: Pool;
  private migrationsPath: string;
  private tableName = 'schema_migrations';

  constructor(pool: Pool, migrationsPath: string) {
    this.pool = pool;
    this.migrationsPath = migrationsPath;
  }

  async initialize(): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS ${this.tableName} (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL UNIQUE,
          executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      logger.info(`Migrations table '${this.tableName}' initialized`);
    } finally {
      client.release();
    }
  }

  async getMigrations(): Promise<Migration[]> {
    try {
      const files = await fs.readdir(this.migrationsPath);
      const sqlFiles = files
        .filter((f) => f.endsWith('.sql'))
        .sort();

      const migrations: Migration[] = [];

      for (const file of sqlFiles) {
        const content = await fs.readFile(
          join(this.migrationsPath, file),
          'utf-8'
        );

        migrations.push({
          name: basename(file, '.sql'),
          up: async (client: PoolClient) => {
            await client.query(content);
          },
          down: async (client: PoolClient) => {
            logger.warn(`Down migration not implemented for ${file}`);
          },
        });
      }

      return migrations;
    } catch (error) {
      logger.error(`Failed to read migrations: ${error}`);
      return [];
    }
  }

  async getExecutedMigrations(): Promise<MigrationRecord[]> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        `SELECT name, executed_at FROM ${this.tableName} ORDER BY executed_at`
      );
      return result.rows;
    } finally {
      client.release();
    }
  }

  async runMigrations(): Promise<void> {
    const client = await this.pool.connect();
    try {
      const allMigrations = await this.getMigrations();
      const executedMigrations = await this.getExecutedMigrations();
      const executedNames = new Set(executedMigrations.map((m) => m.name));

      for (const migration of allMigrations) {
        if (!executedNames.has(migration.name)) {
          try {
            await client.query('BEGIN');
            await migration.up(client);
            await client.query(
              `INSERT INTO ${this.tableName} (name) VALUES ($1)`,
              [migration.name]
            );
            await client.query('COMMIT');
            logger.info(`Executed migration: ${migration.name}`);
          } catch (error) {
            await client.query('ROLLBACK');
            logger.error(`Migration failed: ${migration.name}`, error);
            throw error;
          }
        }
      }

      logger.info('All migrations completed');
    } finally {
      client.release();
    }
  }

  async rollback(steps: number = 1): Promise<void> {
    logger.warn(`Rollback functionality not implemented (attempting to rollback ${steps} steps)`);
  }

  async status(): Promise<void> {
    const allMigrations = await this.getMigrations();
    const executedMigrations = await this.getExecutedMigrations();
    const executedNames = new Set(executedMigrations.map((m) => m.name));

    logger.info('Migration Status:');
    for (const migration of allMigrations) {
      const status = executedNames.has(migration.name) ? '✓' : '✗';
      const executeTime = executedMigrations.find((m) => m.name === migration.name)?.executed_at;
      logger.info(`  ${status} ${migration.name}${executeTime ? ` (${executeTime})` : ''}`);
    }
  }
}

export async function initializeMigrations(pool: Pool): Promise<void> {
  const manager = new MigrationManager(pool, join(process.cwd(), 'shared/migrations'));

  try {
    await manager.initialize();
    await manager.runMigrations();
  } catch (error) {
    logger.error('Failed to initialize migrations', error);
    throw error;
  }
}
