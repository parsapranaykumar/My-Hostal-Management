import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return { uri: config.getOrThrow<string>('MONGODB_URI'), serverSelectionTimeoutMS: 5000 };
      },
    }),
  ],
})
export class DatabaseModule {}
