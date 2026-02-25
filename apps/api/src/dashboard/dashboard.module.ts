import { Module } from '@nestjs/common';
import { ActivityModule } from '@/activity/activity.module';
import { OrderModule } from '@/order/order.module';
import { ReviewModule } from '@/reviews/review.module';
import { AuthModule } from '@/auth/auth.module';
import { SupabaseModule } from '@/supabase/supabase.module';

import { DashboardAdminController } from '@/dashboard/presentation/controllers/dashboard.admin.controller';
import { GetDashboardKpisUseCase } from '@/dashboard/application/use-cases/get-dashboard-kpis.use-case';

@Module({
  imports: [
    ActivityModule,
    OrderModule,
    ReviewModule,
    AuthModule,
    SupabaseModule,
  ],
  controllers: [DashboardAdminController],
  providers: [GetDashboardKpisUseCase],
})
export class DashboardModule {}
