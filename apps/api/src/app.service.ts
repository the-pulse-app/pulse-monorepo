import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export class AppService {
  constructor(private prisma: PrismaService) {}

  getStatus() {
    return {
      date: new Date(),
      status: 'ok',
    };
  }
}
