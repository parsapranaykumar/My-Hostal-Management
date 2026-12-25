import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { OwnerSessionGuard } from './owner-session.guard';
import { AuthSession, AuthSessionSchema } from './schemas/session.schema';
import { Business, BusinessSchema } from './schemas/business.schema';
import { User, UserSchema } from './schemas/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Business.name, schema: BusinessSchema },
      { name: AuthSession.name, schema: AuthSessionSchema },
    ]),
  ],
  controllers: [AuthController],
  providers: [AuthService, OwnerSessionGuard],
  exports: [AuthService, OwnerSessionGuard],
})
export class AuthModule {}
