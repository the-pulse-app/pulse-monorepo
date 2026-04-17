import { Module } from '@nestjs/common';
import { ActivityModule } from '@/activity/activity.module';
import { OrderModule } from '@/order/order.module';
import { ReviewModule } from '@/reviews/review.module';
import { AuthModule } from '@/auth/auth.module';
import { SupabaseModule } from '@/supabase/supabase.module';

import { DashboardAdminController } from '@/dashboard/presentation/controllers/dashboard.admin.controller';
import { GetDashboardKpisUseCase } from '@/dashboard/application/use-cases/get-dashboard-kpis.use-case';
import { ListEmailTemplatesUseCase } from '@/dashboard/application/use-cases/list-email-templates.use-case';
import { GetEmailTemplatePreviewUseCase } from '@/dashboard/application/use-cases/get-email-template-preview.use-case';
import { EmailTemplatePreviewGatewayInterface } from '@/dashboard/domain/interfaces/email-template-preview-gateway.interface';
import { EmailTemplatePreviewService } from '@/infrastructure/email/email-template-preview.service';

@Module({
  imports: [
    ActivityModule,
    OrderModule,
    ReviewModule,
    AuthModule,
    SupabaseModule,
  ],
  controllers: [DashboardAdminController],
  providers: [
    GetDashboardKpisUseCase,
    ListEmailTemplatesUseCase,
    GetEmailTemplatePreviewUseCase,
    {
      provide: EmailTemplatePreviewGatewayInterface,
      useClass: EmailTemplatePreviewService,
    },
  ],
})
export class DashboardModule {}
