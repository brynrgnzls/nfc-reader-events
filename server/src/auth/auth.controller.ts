import {
  Controller,
  Get,
  Res,
  UseGuards,
  Post,
  Request,
  Body,
  HttpCode,
  Req,
  Inject,
} from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { LoginDTO } from './dto/login.dto';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from '../common/guards/jwtAuth.guard';
import { RolesAllowed } from './roles.decorator';
import { Role } from '@/common/enums/roles.enum';
import { RolesGuard } from '../common/guards/roles.guard';
import { RefreshTokenService } from '@/refresh-token/refresh-token.service';
// (removed unused import)

@Controller('auth')
export class AuthController {
  constructor(
    @Inject() private readonly authService: AuthService,
    @Inject() private readonly refreshTokenService: RefreshTokenService,
  ) {}

  @HttpCode(200)
  @Post('/logout')
  async logout(
    @Request() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    // cookie name is 'refresh_token' (underscore) — use consistent key
    if (req.cookies['refresh_token'])
      await this.authService.remove_refresh_token(req.cookies['refresh_token']);

    res.clearCookie(
      'refresh-token',
      this.refreshTokenService.refresh_token_cookie_options,
    );
    return 'Logged out successfully';
  }

  @Post('/login')
  async customLogin(
    @Body() body: LoginDTO,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const { access_token, refresh_token } =
      await this.authService.customizedLogIn(
        body.usernameOrEmail,
        body.password,
      );

    return {
      message: 'Successfully Signed in',
      access_token,
      refresh_token,
    };
  }

  @Post('/default-login')
  async defaultLogin(
    @Body() body: LoginDTO,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const { access_token, refresh_token } = await this.authService.defaultLogIn(
      body.usernameOrEmail,
      body.password,
    );

    res.setCookie(
      'refresh-token',
      refresh_token,
      this.refreshTokenService.refresh_token_cookie_options,
    );

    return {
      message: 'Successfully Signed in',
      access_token,
    };
  }
  @UseGuards(JwtAuthGuard, RolesGuard)
  @RolesAllowed(Role.ADMIN, Role.DEVELOPER)
  @Get('/')
  getProfile(@Request() req: FastifyRequest) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @RolesAllowed(Role.USER, Role.ADMIN, Role.DEVELOPER)
  @Get('refresh-token')
  getAdmin() {
    console.log('hit refresh token endpoint');
    return 'Access granted to user with ADMIN role';
  }
}
