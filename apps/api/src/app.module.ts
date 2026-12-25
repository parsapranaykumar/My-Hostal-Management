import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import Joi from 'joi';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { HealthModule } from './modules/health/health.module';

const configurationModule = ConfigModule.forRoot({
  isGlobal: true,
  envFilePath: ['.env.local', '.env'],
  validationSchema: Joi.object({
    NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
    PORT: Joi.number().port().default(3000),
    FRONTEND_URL: Joi.string().uri().default('http://localhost:5173'),
    MONGODB_URI: Joi.string()
      .pattern(/^mongodb(?:\+srv)?:\/\/\S+$/i)
      .required()
      .messages({
        'string.pattern.base': 'MONGODB_URI must use the MongoDB URI format.',
        'any.required': 'MONGODB_URI is required.',
      }),
    SESSION_SECRET: Joi.string()
      .min(64)
      .max(512)
      .custom((value, helpers) => (/replace-with|change-me|example|placeholder/i.test(value) ? helpers.error('any.invalid') : value))
      .required()
      .messages({
        'string.min': 'SESSION_SECRET must contain at least 64 characters.',
        'string.max': 'SESSION_SECRET is too long.',
        'any.invalid': 'SESSION_SECRET must be a non-placeholder secret.',
        'any.required': 'SESSION_SECRET is required.',
      }),
  }),
});

@Module({
  imports: [
    configurationModule,
    DatabaseModule,
    AuthModule,
    HealthModule,
  ],
})
export class AppModule {}
