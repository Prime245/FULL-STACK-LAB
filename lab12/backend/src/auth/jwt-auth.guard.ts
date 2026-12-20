import {
  CanActivate, ExecutionContext, Injectable, Logger, UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

// Step 2 of the NestJS request lifecycle: Guard.
// Put @UseGuards(JwtAuthGuard) on any route that needs a logged-in user.
// Client must send:  Authorization: Bearer <token>
@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly logger = new Logger('RequestFlow:Guard');

  constructor(private readonly jwt: JwtService) {}

  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest();
    const [type, token] = (req.headers.authorization ?? '').split(' ');
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Missing Bearer token');
    }
    try {
      req.user = this.jwt.verify(token); // { sub, name, email, iat, exp }
      this.logger.log(`[2. Guard] JwtAuthGuard passed for user=${req.user.email} (id=${req.requestId ?? 'n/a'})`);
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
