
import { IDatabaseService } from './adapterInterface.ts';
import { MemoryDatabaseService } from './memoryAdapter.ts';
import { MongoDatabaseService } from './mongoAdapter.ts';
import { PrismaPostgresDatabaseService } from './prismaAdapter.ts';

class DatabaseManager {
  private activeService: IDatabaseService;
  private currentProviderName: 'mongodb' | 'postgresql' | 'memory';
  private memoryFallback: MemoryDatabaseService;
  private initializationPromise: Promise<void>;

  constructor() {
    this.memoryFallback = new MemoryDatabaseService();

    const envProvider = (
      process.env.DATABASE_PROVIDER || 'memory'
    ).toLowerCase();

    if (envProvider === 'mongodb') {
      this.currentProviderName = 'mongodb';
      this.activeService = new MongoDatabaseService();
    } else if (envProvider === 'postgresql') {
      this.currentProviderName = 'postgresql';
      this.activeService = new PrismaPostgresDatabaseService();
    } else {
      this.currentProviderName = 'memory';
      this.activeService = this.memoryFallback;
    }

    this.initializationPromise = this.initialize();
  }

  private async initialize(): Promise<void> {
    console.log(
      `[DatabaseManager] Configured provider: ${this.currentProviderName}`
    );

    try {
      const test = await this.activeService.testConnection();

      if (!test.success) {
        const message =
          `[DatabaseManager] Database connection failed: ${test.message}`;

        if (process.env.NODE_ENV === 'production') {
          throw new Error(
            `${message}. Memory fallback is disabled in production.`
          );
        }

        console.warn(`${message}. Using memory fallback in development.`);
        this.activeService = this.memoryFallback;
        this.currentProviderName = 'memory';
        return;
      }

      await this.activeService.seedInitialData();

      console.log(
        `[DatabaseManager] Active database engine: ${this.activeService.providerName}`
      );
    } catch (err) {
      if (process.env.NODE_ENV === 'production') {
        throw err;
      }

      console.error(
        '[DatabaseManager] Initialization failed:',
        (err as Error).message
      );

      this.activeService = this.memoryFallback;
      this.currentProviderName = 'memory';

      console.warn(
        '[DatabaseManager] Development memory fallback activated.'
      );
    }
  }

  public async waitUntilReady(): Promise<void> {
    await this.initializationPromise;
  }

  public getDatabase(): IDatabaseService {
    return this.activeService;
  }

  public getCurrentProvider(): string {
    return this.activeService.providerName;
  }

  public getActiveEngineName(): string {
    return this.activeService.providerName;
  }

  public async switchProvider(
    newProvider: 'mongodb' | 'postgresql' | 'memory'
  ): Promise<{
    success: boolean;
    message: string;
    activeProvider: string;
  }> {
    if (newProvider === 'memory') {
      if (process.env.NODE_ENV === 'production') {
        return {
          success: false,
          message: 'Memory database switching is disabled in production.',
          activeProvider: this.activeService.providerName,
        };
      }

      this.activeService = this.memoryFallback;
      this.currentProviderName = 'memory';

      return {
        success: true,
        message: 'Switched to Embedded Memory Store.',
        activeProvider: 'memory',
      };
    }

    const candidate: IDatabaseService =
      newProvider === 'mongodb'
        ? new MongoDatabaseService()
        : new PrismaPostgresDatabaseService();

    const test = await candidate.testConnection();

    if (!test.success) {
      return {
        success: false,
        message: `${newProvider} connection failed: ${test.message}`,
        activeProvider: this.activeService.providerName,
      };
    }

    await candidate.seedInitialData();

    this.activeService = candidate;
    this.currentProviderName = newProvider;

    return {
      success: true,
      message: `Successfully connected to ${newProvider}.`,
      activeProvider: newProvider,
    };
  }
}

export const dbManager = new DatabaseManager();
export const getDB = () => dbManager.getDatabase();

