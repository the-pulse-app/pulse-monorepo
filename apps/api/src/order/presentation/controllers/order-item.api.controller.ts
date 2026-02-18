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
import { TransferOrderItemUseCase } from '@/order/application/use-cases/transfer-order-item.use-case';
import { FindUserTicketsUseCase } from '@/order/application/use-cases/find-user-tickets.use-case';
import { FindOrderItemTransfersUseCase } from '@/order/application/use-cases/find-order-item-transfers.use-case';
import {
  TransferTicketRequestDto,
  TransferTicketResponseDto,
} from '@/order/presentation/dtos/transfer-ticket.dto';
import { TicketListResponseDto } from '@/order/presentation/dtos/ticket-response.dto';
import { OrderItemTransferLogListResponseDto } from '@/order/presentation/dtos/order-item-transfer-log.dto';
import { TicketSerializer } from '@/order/presentation/serializers/ticket.serializer';
import { UserProfileType } from '@prisma/client';

@ApiTags('OrderItems')
@Controller('order-items')
export class OrderItemController {
  constructor(
    private readonly transferOrderItemUseCase: TransferOrderItemUseCase,
    private readonly findUserTicketsUseCase: FindUserTicketsUseCase,
    private readonly findOrderItemTransfersUseCase: FindOrderItemTransfersUseCase,
  ) {}

  @Get('my-items')
  @UseGuards(SupabaseAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get current user order items' })
  @ApiResponse({
    status: 200,
    description: 'Order items retrieved successfully',
    type: TicketListResponseDto,
  })
  async getMyItems(
    @CurrentUser() user: RequestUser,
  ): Promise<TicketListResponseDto> {
    const items = await this.findUserTicketsUseCase.execute(
      user.profiles.customer.id,
    );

    return TicketSerializer.toListResponseDto(items);
  }

  @Post(':orderItemId/transfer')
  @UseGuards(SupabaseAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Transfer order item to another user' })
  @ApiParam({
    name: 'orderItemId',
    description: 'Order item UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Order item transferred successfully',
    type: TransferTicketResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid transfer request' })
  @ApiResponse({ status: 404, description: 'Order item or recipient not found' })
  async transferOrderItem(
    @Param('orderItemId') orderItemId: string,
    @Body() payload: TransferTicketRequestDto,
    @CurrentUser() user: RequestUser,
  ): Promise<TransferTicketResponseDto> {
    return await this.transferOrderItemUseCase.execute(
      orderItemId,
      user.profiles.customer.id,
      payload,
    );
  }

  @Get(':orderItemId/transfers')
  @UseGuards(SupabaseAuthGuard, RolesGuard)
  @Roles(UserProfileType.admin)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get order item transfer history' })
  @ApiParam({
    name: 'orderItemId',
    description: 'Order item UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Transfer history retrieved successfully',
    type: OrderItemTransferLogListResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Order item not found' })
  async getOrderItemTransfers(
    @Param('orderItemId') orderItemId: string,
  ): Promise<OrderItemTransferLogListResponseDto> {
    return await this.findOrderItemTransfersUseCase.execute(orderItemId);
  }
}
