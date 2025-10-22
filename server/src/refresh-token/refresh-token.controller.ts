import {
  Controller,
  HttpCode,
  Inject,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { RefreshTokenService } from './refresh-token.service';

@Controller('refresh-token')
export class RefreshTokenController {
  constructor(@Inject() private refreshTokenService: RefreshTokenService) {}
  @Post()
  @HttpCode(200)
  async refresh_token(
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const refresh_token = req.headers.authorization?.split(' ')[1];

    if (refresh_token == null) {
      throw new UnauthorizedException('No refresh token provided');
    }

    const { new_refresh_token, access_token } =
      await this.refreshTokenService.rotateRefreshToken(refresh_token);

    return { access_token, refresh_token: new_refresh_token };
  }
}
