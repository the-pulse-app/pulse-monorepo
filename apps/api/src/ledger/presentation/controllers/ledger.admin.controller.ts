import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { UserProfileType } from '@prisma/client';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import { Roles } from '@/auth/decorators/roles.decorator';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import type { RequestUser } from '@/auth/types/request-user.interface';
import { GetCompanyBalanceUseCase } from '@/ledger/application/use-cases/get-company-balance.use-case';
import { CreateCompanyFundingEntryUseCase } from '@/ledger/application/use-cases/create-company-funding-entry.use-case';
import {
  CompanyLedgerResponseDto,
  LedgerEntryResponseDto,
} from '@/ledger/presentation/dtos/ledger-response.dto';
import { ManualCompanyFundingRequestDto } from '@/ledger/presentation/dtos/manual-company-funding.dto';
import { DistributeCompanyCreditsUseCase } from '@/ledger/application/use-cases/distribute-company-credits.use-case';
import { ResolveCompanyLedgerScopeUseCase } from '@/ledger/application/use-cases/resolve-company-ledger-scope.use-case';
import {
  CompanyCreditDistributionResponseDto,
  DistributeCompanyCreditsDto,
} from '@/ledger/presentation/dtos/distribute-company-credits.dto';

@ApiTags('Admin - Ledger')
@ApiBearerAuth()
@Controller('ledger-admin')
@UseGuards(SupabaseAuthGuard, RolesGuard)
@Roles(UserProfileType.employer, UserProfileType.admin)
export class LedgerAdminController {
  constructor(
    private readonly getCompanyBalanceUseCase: GetCompanyBalanceUseCase,
    private readonly createCompanyFundingEntryUseCase: CreateCompanyFundingEntryUseCase,
    private readonly resolveCompanyLedgerScopeUseCase: ResolveCompanyLedgerScopeUseCase,
    private readonly distributeCompanyCreditsUseCase: DistributeCompanyCreditsUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get company ledger history for current employer' })
  @ApiResponse({
    status: 200,
    type: CompanyLedgerResponseDto,
  })
  async getCompanyLedger(
    @CurrentUser() user: RequestUser,
    @Query('companyId') companyId?: string,
  ): Promise<CompanyLedgerResponseDto> {
    const scope = this.resolveCompanyLedgerScopeUseCase.execute({
      user,
      companyId,
    });

    return this.getCompanyBalanceUseCase.execute(scope.companyId);
  }

  @Post('funding')
  @Roles(UserProfileType.admin)
  @ApiOperation({ summary: 'Create a confirmed manual company funding entry' })
  @ApiResponse({
    status: 201,
    type: LedgerEntryResponseDto,
  })
  async createCompanyFunding(
    @CurrentUser() user: RequestUser,
    @Body() dto: ManualCompanyFundingRequestDto,
  ): Promise<LedgerEntryResponseDto> {
    return this.createCompanyFundingEntryUseCase.execute({
      companyId: dto.companyId,
      amount: dto.amount,
      note: dto.note,
      user,
    });
  }

  @Post('distributions')
  @ApiOperation({ summary: 'Distribute company credits to employees' })
  @ApiResponse({
    status: 201,
    type: CompanyCreditDistributionResponseDto,
  })
  async distributeCompanyCredits(
    @CurrentUser() user: RequestUser,
    @Body() dto: DistributeCompanyCreditsDto,
  ): Promise<CompanyCreditDistributionResponseDto> {
    return this.distributeCompanyCreditsUseCase.execute({
      user,
      recipients: dto.recipients,
      message: dto.message,
    });
  }
}
