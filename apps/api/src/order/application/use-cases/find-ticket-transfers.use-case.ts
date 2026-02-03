import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { TicketTransferLogListResponseDto } from '@/order/presentation/dtos/ticket-transfer-log.dto';

@Injectable()
export class FindTicketTransfersUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(ticketId: string): Promise<TicketTransferLogListResponseDto> {
    const ticket = await this.prisma.orderItem.findUnique({
      where: { id: ticketId },
      select: { id: true },
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    const transfers = await this.prisma.ticketTransferLog.findMany({
      where: { orderItemId: ticketId },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        fromUserId: true,
        toUserId: true,
        createdAt: true,
      },
    });

    return {
      transfers: transfers.map((transfer) => ({
        id: transfer.id,
        ticketId,
        fromUserId: transfer.fromUserId,
        toUserId: transfer.toUserId,
        transferredAt: transfer.createdAt.toISOString(),
      })),
      total: transfers.length,
    };
  }
}
