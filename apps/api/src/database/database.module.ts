import { Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const logger = new Logger('DatabaseModule');
        const uri = config.getOrThrow<string>('MONGODB_URI');
        logger.log('MongoDB URI loaded from API configuration.');
        return {
          uri,
          serverSelectionTimeoutMS: 5000,
          onConnectionCreate: (connection) => {
            logger.log('Mongoose connection attempt started.');
            connection.on('connected', () => logger.log('MongoDB connection established.'));
            connection.on('error', (error: Error & { code?: string }) => {
              const code = error.code ? ` (${error.code})` : '';
              logger.error(`MongoDB connection error: ${error.name}${code}`);
            });
          },
        };
      },
    }),
  ],
})
export class DatabaseModule {}
