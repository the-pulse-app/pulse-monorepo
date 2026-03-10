import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import type { RequestUser } from '@/auth/types/request-user.interface';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';

import { GetDashboardKpisUseCase } from '@/dashboard/application/use-cases/get-dashboard-kpis.use-case';
import { DashboardKpisResponseDto } from '@/dashboard/presentation/dtos/dashboard-kpis-response.dto';
import { AccessContextService } from '@/auth/access-context.service';

@ApiTags('dashboard-admin')
@Controller('dashboard-admin')
@UseGuards(SupabaseAuthGuard)
export class DashboardAdminController {
  constructor(
    private readonly getDashboardKpis: GetDashboardKpisUseCase,
    private readonly accessContextService: AccessContextService,
  ) {}

  @Get('kpis')
  @ApiOperation({ summary: 'Get dashboard KPIs for current organizer' })
  @ApiResponse({
    status: 200,
    description: 'Dashboard KPIs retrieved successfully',
    type: DashboardKpisResponseDto,
  })
  async getKpis(
    @CurrentUser() user: RequestUser,
  ): Promise<DashboardKpisResponseDto> {
    const organizerProfileId =
      this.accessContextService.getEffectiveOrganizerId(user);
    return this.getDashboardKpis.execute({ organizerProfileId });
  }
}
