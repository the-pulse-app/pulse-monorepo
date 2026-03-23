import { CanActivate, ForbiddenException, Injectable } from '@nestjs/common';

@Injectable()
export class NonProductionGuard implements CanActivate {
  canActivate(): boolean {
    const env = process.env.NODE_ENV?.toLowerCase();

    if (env === 'production') {
      throw new ForbiddenException(
        'Esta ruta está deshabilitada en producción',
      );
    }

    return true;
  }
}
