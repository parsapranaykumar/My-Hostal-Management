import { Logger, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import Joi from 'joi';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './modules/health/health.module';

const configurationModule = ConfigModule.forRoot({
  isGlobal: true,
  envFilePath: '.env',
  validationSchema: Joi.object({
    NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
    PORT: Joi.number().port().default(3000),
    FRONTEND_URL: Joi.string().uri().default('http://localhost:5173'),
    MONGODB_URI: Joi.string().uri().allow('').default(''),
    SESSION_SECRET: Joi.string().allow('').optional(),
  }),
});

const hasMongoUri = Boolean(process.env.MONGODB_URI?.trim());
if (!hasMongoUri) {
  new Logger('DatabaseModule').warn('MONGODB_URI is not set; database integration is disabled.');
}

@Module({
  imports: [
    configurationModule,
    ...(hasMongoUri ? [DatabaseModule] : []),
    HealthModule,
  ],
})
export class AppModule {}
