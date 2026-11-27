import { Test, TestingModule } from '@nestjs/testing';
import { getConnectionToken } from '@nestjs/mongoose';
import { Connection, ConnectionStates } from 'mongoose';
import { HealthService } from './health.service';

describe('HealthService', () => {
  let service: HealthService;
  const connection = {
    readyState: ConnectionStates.connected,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HealthService,
        {
          provide: getConnectionToken(),
          useValue: connection,
        },
      ],
    }).compile();

    service = module.get<HealthService>(HealthService);
  });

  it('reports healthy when MongoDB is connected', () => {
    const result = service.checkHealth();

    expect(result.status).toBe('ok');
    expect(result.database).toBe('connected');
  });
});
