import { Injectable, ConflictException } from '@nestjs/common';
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

  async subscribeToWaitlist(email: string) {
    try {
      const waitlistEntry = await this.prisma.waitlist.create({
        data: { email },
      });

      return {
        message: 'Te sumaste a la lista de espera con éxito',
        email: waitlistEntry.email,
        subscribedAt: waitlistEntry.createdAt,
      };
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException(
          'Ese email ya está suscripto a la lista de espera',
        );
      }
      throw error;
    }
  }
}
