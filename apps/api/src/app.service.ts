import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export class AppService {
  constructor(private prisma: PrismaService) {}

  getStatus() {
    return {
      date: new Date(),
      status: 'ok',
      dashboardUrl: process.env.DASHBOARD_URL, 
      apiUrl: process.env.API_URL,
    };
  }
}
