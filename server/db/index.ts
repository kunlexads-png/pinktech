import { IDatabaseService } from './adapterInterface.js';
import { MemoryDatabaseService } from './memoryAdapter.js';
import { MongoDatabaseService } from './mongoAdapter.js';
import { PrismaPostgresDatabaseService } from './prismaAdapter.js';

class DatabaseManager {
  private activeService: IDatabaseService;
  private currentProviderName: 'mongodb' | 'postgresql' | 'memory';
  private memoryFallback: MemoryDatabaseService;

  constructor() {
    this.memoryFallback = new MemoryDatabaseService();
    const envProvider = (process.env.DATABASE_PROVIDER || 'memory').toLowerCase();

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

    this.initialize();
  }

  private async initialize() {
    console.log(`[DatabaseManager] Selected provider: ${this.currentProviderName}`);
    try {
      const test = await this.activeService.testConnection();
      if (!test.success && this.currentProviderName !== 'memory') {
        console.warn(`[DatabaseManager] ${this.currentProviderName} not reachable (${test.message}). Operating on resilient store.`);
        // Fall back to memory fallback so the app stays 100% interactive and functional
        this.activeService = this.memoryFallback;
      } else {
        await this.activeService.seedInitialData();
      }
    } catch (err) {
      console.warn(`[DatabaseManager] Initialization notice:`, (err as Error).message);
      this.activeService = this.memoryFallback;
    }
  }

  public getDatabase(): IDatabaseService {
    return this.activeService;
  }

  public getCurrentProvider(): string {
    return this.currentProviderName;
  }

  public getActiveEngineName(): string {
    return this.activeService.providerName;
  }

  public async switchProvider(newProvider: 'mongodb' | 'postgresql' | 'memory'): Promise<{ success: boolean; message: string; activeProvider: string }> {
    this.currentProviderName = newProvider;
    if (newProvider === 'mongodb') {
      const mongo = new MongoDatabaseService();
      const test = await mongo.testConnection();
      if (test.success) {
        this.activeService = mongo;
        await this.activeService.seedInitialData();
        return { success: true, message: 'Successfully connected to MongoDB via Mongoose.', activeProvider: 'mongodb' };
      } else {
        return { success: false, message: `MongoDB connection failed: ${test.message}. Reverted to local store.`, activeProvider: this.activeService.providerName };
      }
    } else if (newProvider === 'postgresql') {
      const pg = new PrismaPostgresDatabaseService();
      const test = await pg.testConnection();
      if (test.success) {
        this.activeService = pg;
        await this.activeService.seedInitialData();
        return { success: true, message: 'Successfully connected to PostgreSQL via Prisma.', activeProvider: 'postgresql' };
      } else {
        return { success: false, message: `PostgreSQL connection failed: ${test.message}. Reverted to local store.`, activeProvider: this.activeService.providerName };
      }
    } else {
      this.activeService = this.memoryFallback;
      return { success: true, message: 'Switched to Embedded Memory Store.', activeProvider: 'memory' };
    }
  }
}

export const dbManager = new DatabaseManager();
export const getDB = () => dbManager.getDatabase();
