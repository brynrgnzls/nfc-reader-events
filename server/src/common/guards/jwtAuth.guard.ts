import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JsonWebTokenError } from '@nestjs/jwt';
import { AuthGuard } from '@nestjs/passport';
import { JWT_Access_Token_Payload } from '../types/jwt.type';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest(
    _err: any,
    user: JWT_Access_Token_Payload | any,
    info: JsonWebTokenError,
    _context: ExecutionContext,
  ) {
    switch (info?.name) {
      case 'TokenExpiredError':
        throw new UnauthorizedException('TOKEN_EXPIRED');
      case 'JsonWebTokenError':
        throw new UnauthorizedException('INVALID_TOKEN');
      case 'NotBeforeError':
        throw new UnauthorizedException('TOKEN_NOT_ACTIVE');
      case 'No auth token':
        throw new UnauthorizedException('NO_TOKEN');
      case 'Error':
        throw new UnauthorizedException('TOKEN_NOT_PROVIDED');
    }

    return user;
  }
}
