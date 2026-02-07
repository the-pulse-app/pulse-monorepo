import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { TransferTicketRequestDto, TransferTicketResponseDto } from '@/order/presentation/dtos/transfer-ticket.dto';
import { Prisma, UserProfileType } from '@prisma/client';

@Injectable()
export class TransferTicketUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(
    ticketId: string,
    requesterUserId: string,
    payload: TransferTicketRequestDto,
  ): Promise<TransferTicketResponseDto> {
    if (!payload.recipientUserId && !payload.email) {
      throw new BadRequestException('recipientUserId or email is required');
    }

    if (payload.recipientUserId && payload.email) {
      throw new BadRequestException('Provide only recipientUserId or email');
    }

    let recipientId: string | null = payload.recipientUserId ?? null;

    if (!recipientId) {
      const email = payload.email!.trim().toLowerCase();
      const rows = await this.prisma.$queryRaw<Array<{ id: string }>>(
        Prisma.sql`
          SELECT up.id
          FROM public.user_profiles up
          JOIN public.auth_users_view au ON up.user_id = au.id
          WHERE lower(au.email) = ${email}
            AND up."type" = CAST(${UserProfileType.customer} AS "UserProfileType")
          LIMIT 1
        `,
      );
      recipientId = rows[0]?.id ?? null;
    }

    if (!recipientId) {
      throw new NotFoundException('Recipient user not found');
    }

    if (recipientId === requesterUserId) {
      throw new BadRequestException('Cannot transfer ticket to yourself');
    }

    return await this.prisma.$transaction(async (tx) => {
      const requesterProfile = await tx.userProfile.findUnique({
        where: { id: requesterUserId },
        select: { name: true },
      });

      const ticket = await tx.orderItem.findUnique({
        where: { id: ticketId },
        select: {
          id: true,
          userId: true,
          scannedAt: true,
        },
      });

      if (!ticket) {
        throw new NotFoundException('Ticket not found');
      }

      if (ticket.userId !== requesterUserId) {
        throw new BadRequestException(
          'Ticket does not belong to the requesting user',
        );
      }

      if (ticket.scannedAt) {
        throw new BadRequestException('Ticket already scanned');
      }

      const updated = await tx.orderItem.updateMany({
        where: {
          id: ticketId,
          userId: requesterUserId,
          scannedAt: null,
        },
        data: {
          userId: recipientId,
          receivedFromName: requesterProfile?.name ?? null,
        },
      });

      if (updated.count !== 1) {
        throw new BadRequestException('Ticket transfer failed');
      }

      const transferLog = await tx.ticketTransferLog.create({
        data: {
          orderItemId: ticketId,
          fromUserId: requesterUserId,
          toUserId: recipientId,
        },
        select: {
          createdAt: true,
        },
      });

      return {
        success: true,
        ticketId,
        fromUserId: requesterUserId,
        toUserId: recipientId,
        transferredAt: transferLog.createdAt.toISOString(),
      };
    });
  }
}
