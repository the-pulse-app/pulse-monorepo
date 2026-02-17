import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '@/prisma/prisma.module';
import { ServiceChargeService } from '@/service-charge/application/services/service-charge.service';

@Module({
  imports: [ConfigModule, PrismaModule],
  providers: [ServiceChargeService],
  exports: [ServiceChargeService],
})
export class ServiceChargeModule {}
