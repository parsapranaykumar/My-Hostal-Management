import { Test } from '@nestjs/testing';
import { HealthController } from '../src/modules/health/health.controller';
import { HealthModule } from '../src/modules/health/health.module';

jest.mock('@mhm/shared', () => ({ APP_NAME: 'My Hostel Management' }));

describe('HealthController', () => {
  it('returns a basic application status', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [HealthModule] }).compile();
    const controller = moduleRef.get(HealthController);
    expect(controller.getHealth()).toMatchObject({ status: 'ok', service: 'My Hostel Management' });
    await moduleRef.close();
  });
});
