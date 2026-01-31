import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import type { RequestUser } from '@/auth/types/request-user.interface';
import { TransferTicketUseCase } from '@/order/application/use-cases/transfer-ticket.use-case';
import { FindUserTicketsUseCase } from '@/order/application/use-cases/find-user-tickets.use-case';
import {
  TransferTicketRequestDto,
  TransferTicketResponseDto,
} from '@/order/presentation/dtos/transfer-ticket.dto';
import { TicketListResponseDto } from '@/order/presentation/dtos/ticket-response.dto';
import { TicketSerializer } from '@/order/presentation/serializers/ticket.serializer';

@ApiTags('Tickets')
@Controller('tickets')
export class TicketController {
  constructor(
    private readonly transferTicketUseCase: TransferTicketUseCase,
    private readonly findUserTicketsUseCase: FindUserTicketsUseCase,
  ) {}

  @Get('my-tickets')
  @UseGuards(SupabaseAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get current user tickets' })
  @ApiResponse({
    status: 200,
    description: 'Tickets retrieved successfully',
    type: TicketListResponseDto,
  })
  async getMyTickets(
    @CurrentUser() user: RequestUser,
  ): Promise<TicketListResponseDto> {
    const items = await this.findUserTicketsUseCase.execute(
      user.profiles.customer.id,
    );

    return TicketSerializer.toListResponseDto(items);
  }

  @Post(':ticketId/transfer')
  @UseGuards(SupabaseAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Transfer ticket to another user' })
  @ApiParam({
    name: 'ticketId',
    description: 'Ticket UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Ticket transferred successfully',
    type: TransferTicketResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid transfer request' })
  @ApiResponse({ status: 404, description: 'Ticket or recipient not found' })
  async transferTicket(
    @Param('ticketId') ticketId: string,
    @Body() payload: TransferTicketRequestDto,
    @CurrentUser() user: RequestUser,
  ): Promise<TransferTicketResponseDto> {
    return await this.transferTicketUseCase.execute(
      ticketId,
      user.profiles.customer.id,
      payload,
    );
  }
}
