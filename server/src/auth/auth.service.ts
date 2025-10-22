import {
  ConflictException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { RefreshToken } from '@/refresh-token/entities/refresh-token.entity';
import { RefreshTokenService } from '@/refresh-token/refresh-token.service';
import {
  JWT_Access_Token_Payload,
  JWT_Refresh_Token_Payload,
} from '@/common/types/jwt.type';
import axios from 'axios';
import { SystemService } from '@/system/system.service';
import { randomUUID } from 'crypto';
import { Role } from '@/common/enums/roles.enum';
import urlEnums from '@/common/enums/url.enum';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private refreshTokenService: RefreshTokenService,
    private systemService: SystemService,
  ) {}

  async remove_refresh_token(refresh_token: string) {
    try {
      const verified_token =
        this.jwtService.verify<JWT_Refresh_Token_Payload>(refresh_token);
      await this.refreshTokenService.deleteByJti(verified_token.jti);
    } catch (error: any) {
      // jsonwebtoken errors include a `name` property like 'JsonWebTokenError' or 'TokenExpiredError'
      if (error?.name) {
        throw new HttpException('Invalid token', HttpStatus.UNAUTHORIZED);
      }
    }
  }

  validate_jwt_token(token: string) {
    try {
      const verified_token =
        this.jwtService.verify<JWT_Access_Token_Payload>(token);
      return verified_token;
    } catch (error: any) {
      console.error('JWT validation error:', error);
      const name = error?.name;
      if (name) {
        switch (name) {
          case 'TokenExpiredError':
            throw new HttpException('TOKEN_EXPIRED', HttpStatus.UNAUTHORIZED);
          case 'JsonWebTokenError':
            throw new HttpException('INVALID_TOKEN', HttpStatus.UNAUTHORIZED);
          case 'NotBeforeError':
            throw new HttpException(
              'TOKEN_NOT_ACTIVE',
              HttpStatus.UNAUTHORIZED,
            );
        }
      }
      throw new HttpException(
        'Could not validate token',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  async customizedLogIn(emailOrUsername: string, password: string) {
    const loginId = randomUUID();
    const jti = randomUUID();

    const systemRecord = await this.systemService.getSystemRecord();

    if (!systemRecord) throw new ConflictException('Configure Login API first');
    if (!systemRecord.login_api)
      throw new ConflictException('Login API not set');

    if (
      systemRecord.login_api.includes(
        urlEnums.SERVER_URL + '/auth/default-login',
      )
    ) {
      console.log('Using default login internally');
      return this.defaultLogIn(emailOrUsername, password);
    }

    const loginRes = await axios.post(systemRecord.login_api, {
      email: emailOrUsername,
      password,
    });

    if (loginRes.status === 401)
      throw new UnauthorizedException('Incorrect Credentials');
    if (loginRes.status !== 200)
      throw new ServiceUnavailableException(
        'Unale to process request login request',
      );

    console.log(
      `✅  Successful login response from external API ${systemRecord.login_api}`,
    );

    const access_token = loginRes.data.token;
    const bp_token = loginRes.data.bp_token;

    if (!access_token)
      throw new ConflictException('No access_token in the Login response body');

    if (!bp_token)
      throw new ConflictException('No bp_token in the Login response body');

    await this.systemService.storeTokens(access_token, bp_token);
    await this.systemService.upsertSystem({ login_id: loginId });

    const system_access_token = this.refreshTokenService.create_access_token({
      sub: loginId,
      jti,
      roles: [Role.DEVELOPER],
    });
    const system_refresh_token = await this.refreshTokenService.store({
      sub: loginId,
      jti,
    });

    return {
      access_token: system_access_token,
      refresh_token: system_refresh_token.refreshToken,
    };
  }

  async defaultLogIn(emailOrUsername: string, password: string) {
    const loginId = randomUUID();
    const jti = randomUUID();

    if (emailOrUsername !== 'admin' || password !== 'admin12345678')
      throw new UnauthorizedException('Incorrect Credentials');

    const access_token = this.refreshTokenService.create_access_token({
      sub: loginId,
      jti,
      roles: [Role.DEVELOPER],
    });
    const { refreshToken, refreshTokenEntity } =
      await this.refreshTokenService.store({
        sub: loginId,
        jti,
      });

    return {
      access_token,
      refresh_token: refreshToken,
    };
  }
}
