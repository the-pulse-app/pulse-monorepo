import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from '@/prisma/prisma.module';
import { SupabaseModule } from '@/supabase/supabase.module';
import { AuthModule } from '@/auth/auth.module';
import { CategoryModule } from '@/category/category.module';
import { ActivityTypeModule } from '@/activity-type/activity-type.module';
import { ActivityModule } from '@/activity/activity.module';
import { ProfileModule } from '@/profile/profile.module';
import { OrganizationModule } from '@/organization/organization.module';
import { UploadsModule } from '@/uploads/uploads.module';
import { SellableModule } from '@/sellable/sellable.module';
import { OrderModule } from '@/order/order.module';
import { ScheduleModule } from '@/schedule/schedule.module';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from '@/logger/logger.module';
import { ReviewModule } from './reviews/review.module';
import { DashboardModule } from '@/dashboard/dashboard.module';
import { CompanyModule } from '@/company/company.module';
import { EmailModule } from '@/email/email.module';
import { LedgerModule } from '@/ledger/ledger.module';

@Module({
  imports: [
    LoggerModule,
    PrismaModule,
    ProfileModule.forRoot(),
    OrganizationModule,
    UploadsModule,
    SupabaseModule,
    AuthModule,
    CategoryModule,
    ActivityTypeModule,
    ActivityModule,
    SellableModule,
    OrderModule,
    ScheduleModule,
    ConfigModule.forRoot({ isGlobal: true }),
    EmailModule,
    ReviewModule,
    DashboardModule,
    CompanyModule,
    LedgerModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
