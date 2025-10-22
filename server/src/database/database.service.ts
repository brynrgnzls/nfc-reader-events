import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class DatabaseService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseService.name);

  constructor(private readonly dataSource: DataSource) {}

  async onModuleInit() {
    const isDbConnected = await this.isDatabaseConnected();

    if (isDbConnected) this.logger.log('🛢️  Database connected successfully');
    else this.logger.error('❌  Database connection failed');
  }

  async isDatabaseConnected(): Promise<boolean> {
    try {
      await this.dataSource.query('SELECT 1');
      return true;
    } catch {
      return false;
    }
  }
}
