import { forwardRef, Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategy/jwt.strategy';
import { RefreshTokenModule } from '@/refresh-token/refresh-token.module';
import { RefreshToken } from '@/refresh-token/entities/refresh-token.entity';
import { System } from '@/system/system.entity';
import { SystemModule } from '@/system/system.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([RefreshToken, System]),
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '15d' },
    }),
    forwardRef(() => RefreshTokenModule), // ✅ lazy import
    SystemModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService], // must export AuthService
})
export class AuthModule {}
