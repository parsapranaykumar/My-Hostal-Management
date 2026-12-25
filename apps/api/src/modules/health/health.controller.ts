import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { APP_NAME, type HealthStatus } from '@mhm/shared';

@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Check whether the API process is responding' })
  getHealth(): HealthStatus {
    return { status: 'ok', service: APP_NAME, timestamp: new Date().toISOString() };
  }
}
