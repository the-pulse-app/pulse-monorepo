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
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import type { RequestUser } from '@/auth/types/request-user.interface';
import { TransferTicketUseCase } from '@/order/application/use-cases/transfer-ticket.use-case';
import { FindUserTransferredTicketsUseCase } from '@/order/application/use-cases/find-user-transferred-tickets.use-case';
import { FindTicketTransfersUseCase } from '@/order/application/use-cases/find-ticket-transfers.use-case';
import {
  TransferTicketRequestDto,
  TransferTicketResponseDto,
} from '@/order/presentation/dtos/transfer-ticket.dto';
import { TicketListResponseDto } from '@/order/presentation/dtos/ticket-response.dto';
import { TicketTransferLogListResponseDto } from '@/order/presentation/dtos/ticket-transfer-log.dto';
import { TicketSerializer } from '@/order/presentation/serializers/ticket.serializer';
import { UserProfileType } from '@prisma/client';

@ApiTags('Tickets')
@Controller('tickets')
export class TicketController {
  constructor(
    private readonly transferTicketUseCase: TransferTicketUseCase,
    private readonly findUserTransferredTicketsUseCase: FindUserTransferredTicketsUseCase,
    private readonly findTicketTransfersUseCase: FindTicketTransfersUseCase,
  ) {}

  @Get('my-transf-tickets')
  @UseGuards(SupabaseAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get current user transferred tickets' })
  @ApiResponse({
    status: 200,
    description: 'Tickets retrieved successfully',
    type: TicketListResponseDto,
  })
  async getMyTransferredTickets(
    @CurrentUser() user: RequestUser,
  ): Promise<TicketListResponseDto> {
    const items = await this.findUserTransferredTicketsUseCase.execute(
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

  @Get(':ticketId/transfers')
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles(UserProfileType.admin)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get ticket transfer history' })
  @ApiParam({
    name: 'ticketId',
    description: 'Ticket UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Transfer history retrieved successfully',
    type: TicketTransferLogListResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Ticket not found' })
  async getTicketTransfers(
    @Param('ticketId') ticketId: string,
  ): Promise<TicketTransferLogListResponseDto> {
    return await this.findTicketTransfersUseCase.execute(ticketId);
  }
}




