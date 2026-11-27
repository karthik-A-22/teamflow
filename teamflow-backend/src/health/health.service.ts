import { ServiceUnavailableException, Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection, ConnectionStates } from 'mongoose';

@Injectable()
export class HealthService {
  constructor(
    @InjectConnection()
    private readonly connection: Connection,
  ) {}

  checkHealth() {
    const databaseConnected =
      this.connection.readyState === ConnectionStates.connected;

    if (!databaseConnected) {
      throw new ServiceUnavailableException({
        status: 'error',
        application: 'TeamFlow API',
        database: 'disconnected',
        timestamp: new Date().toISOString(),
      });
    }

    return {
      status: 'ok',
      application: 'TeamFlow API',
      database: 'connected',
      timestamp: new Date().toISOString(),
    };
  }
}
