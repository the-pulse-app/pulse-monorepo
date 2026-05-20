import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import type { RequestUser } from '@/auth/types/request-user.interface';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';

import { GetDashboardKpisUseCase } from '@/dashboard/application/use-cases/get-dashboard-kpis.use-case';
import { DashboardKpisResponseDto } from '@/dashboard/presentation/dtos/dashboard-kpis-response.dto';
import { resolveEffectiveOrganizerId } from '@/auth/utils/impersonation-context';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { UserProfileType } from '@prisma/client';
import { ListEmailTemplatesUseCase } from '@/dashboard/application/use-cases/list-email-templates.use-case';
import { GetEmailTemplatePreviewUseCase } from '@/dashboard/application/use-cases/get-email-template-preview.use-case';
import {
  EmailTemplateListResponseDto,
  EmailTemplatePreviewResponseDto,
} from '@/dashboard/presentation/dtos/email-template-preview-response.dto';
import { EmailTemplatePreviewQueryDto } from '@/dashboard/presentation/dtos/email-template-preview-query.dto';

@ApiTags('dashboard-admin')
@Controller('dashboard-admin')
@UseGuards(SupabaseAuthGuard)
export class DashboardAdminController {
  constructor(
    private readonly getDashboardKpis: GetDashboardKpisUseCase,
    private readonly listEmailTemplatesUseCase: ListEmailTemplatesUseCase,
    private readonly getEmailTemplatePreviewUseCase: GetEmailTemplatePreviewUseCase,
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
    const organizerProfileId = resolveEffectiveOrganizerId(user);
    const includeGlobal = user.hasAdmin && !user.isImpersonating;
    return this.getDashboardKpis.execute({ organizerProfileId, includeGlobal });
  }

  @Get('email-templates')
  @UseGuards(RolesGuard)
  @Roles(UserProfileType.admin)
  @ApiOperation({ summary: 'List available admin email previews' })
  @ApiResponse({
    status: 200,
    description: 'Email templates retrieved successfully',
    type: EmailTemplateListResponseDto,
  })
  async listEmailTemplates(): Promise<EmailTemplateListResponseDto> {
    const templates = await this.listEmailTemplatesUseCase.execute();
    return { templates };
  }

  @Get('email-templates/:templateId/preview')
  @UseGuards(RolesGuard)
  @Roles(UserProfileType.admin)
  @ApiOperation({ summary: 'Render one admin email preview' })
  @ApiParam({
    name: 'templateId',
    description: 'Email template identifier',
    example: 'onboarding-customer',
  })
  @ApiResponse({
    status: 200,
    description: 'Email preview rendered successfully',
    type: EmailTemplatePreviewResponseDto,
  })
  async getEmailTemplatePreview(
    @Param('templateId') templateId: string,
    @Query() query: EmailTemplatePreviewQueryDto,
  ): Promise<EmailTemplatePreviewResponseDto> {
    return this.getEmailTemplatePreviewUseCase.execute({
      templateId,
      scenarioId: query.scenarioId,
    });
  }
}
