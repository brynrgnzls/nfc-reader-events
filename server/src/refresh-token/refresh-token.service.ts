import {
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RefreshToken } from './entities/refresh-token.entity';
import bcrypt from 'bcrypt';
import { AuthService } from '@/auth/auth.service';
import { JWT_Access_Token_Payload } from '@/common/types/jwt.type';
import { JwtService } from '@nestjs/jwt';
import { CookieSerializeOptions } from '@fastify/cookie';

@Injectable()
export class RefreshTokenService {
  refresh_token_cookie_options: CookieSerializeOptions = {
    httpOnly: true,
    // Secure must be true for SameSite=None to be accepted by modern browsers.
    // Prefer enabling secure when in production or when CLIENT_URL uses https.
    secure:
      process.env.NODE_ENV === 'production' ||
      String(process.env.CLIENT_URL || '').startsWith('https'),
    // If secure is true we can use 'none' to allow cross-site cookies.
    // Otherwise fall back to 'lax' for development over http to avoid cookie rejection.
    sameSite: 'lax',
    path: '/',
  };

  constructor(
    @InjectRepository(RefreshToken)
    private refreshTokenRepo: Repository<RefreshToken>,
    private jwtService: JwtService,
    @Inject(forwardRef(() => AuthService)) private authService: AuthService,
  ) {}

  /**
   * Rotate the refresh token by updating the hashed token in the database and returning a new access token
   * @param jti
   * @param newToken
   * @returns
   */

  deleteByJti(jti: string) {
    return this.refreshTokenRepo.delete({ jti });
  }

  async rotateRefreshToken(refresh_token: string) {
    const verified_token = this.authService.validate_jwt_token(refresh_token);

    const token_exist = await this.refreshTokenRepo.findOne({
      where: { jti: verified_token.jti },
    });

    const new_refresh_token = this.create_refresh_token({
      sub: verified_token.sub,
      jti: verified_token.jti,
    });

    const refresh_token_entity = this.refreshTokenRepo.create({
      ...token_exist,
      hashed_token: await bcrypt.hash(new_refresh_token, 7),
    });

    const access_token = this.create_access_token({
      sub: verified_token.sub,
      roles: verified_token.roles,
      jti: verified_token.jti,
    });

    await this.refreshTokenRepo.save(refresh_token_entity);

    return {
      new_refresh_token,
      access_token,
    };
  }

  async store(payload: { sub: string; jti: string }) {
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '30d' });

    const refreshTokenEntity = this.refreshTokenRepo.create({
      jti: payload.jti,
      hashed_token: bcrypt.hashSync(refreshToken, 10),
    });

    return {
      refreshTokenEntity: await this.refreshTokenRepo.save(refreshTokenEntity),
      refreshToken,
    };
  }

  create_access_token(payload: JWT_Access_Token_Payload) {
    return this.jwtService.sign(payload, { expiresIn: '1d' });
  }

  private create_refresh_token(payload: { sub: string; jti: string }) {
    return this.jwtService.sign(payload, { expiresIn: '1d' });
  }
}
