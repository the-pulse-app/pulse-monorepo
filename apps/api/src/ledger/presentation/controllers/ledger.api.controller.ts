import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import type { RequestUser } from '@/auth/types/request-user.interface';
import { GetLedgerBalanceUseCase } from '@/ledger/application/use-cases/get-ledger-balance.use-case';
import { LedgerBalanceResponseDto } from '@/ledger/presentation/dtos/ledger-response.dto';

@ApiTags('Ledger')
@ApiBearerAuth()
@Controller('ledger')
@UseGuards(SupabaseAuthGuard)
export class LedgerController {
  constructor(
    private readonly getLedgerBalanceUseCase: GetLedgerBalanceUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get the current customer ledger' })
  @ApiResponse({
    status: 200,
    type: LedgerBalanceResponseDto,
  })
  async getMyLedger(
    @CurrentUser() user: RequestUser,
  ): Promise<LedgerBalanceResponseDto> {
    const customerProfile = user.profiles?.customer;

    if (!customerProfile?.ledgerId || customerProfile.unassignedAt) {
      return {
        ledgerId: customerProfile?.ledgerId ?? null,
        balance: 0,
        entries: [],
      };
    }

    return this.getLedgerBalanceUseCase.execute(customerProfile.ledgerId);
  }
}
