import { BadRequestException, Injectable } from '@nestjs/common';
import {
  LedgerEntry,
  LedgerEntryType,
  UserProfile,
  UserProfileStatus,
  UserProfileType,
} from '@prisma/client';
import { pesosToCredits } from '@/infrastructure/shared/credits.util';

@Injectable()
export class LedgerDomainService {
  validateEntry(input: {
    ledgerId: string;
    amount: number;
    type: LedgerEntryType;
  }) {
    if (!input.ledgerId) {
      throw new BadRequestException('El `ledgerId` es obligatorio');
    }

    if (!Number.isInteger(input.amount) || input.amount <= 0) {
      throw new BadRequestException(
        'El monto tiene que ser un entero positivo',
      );
    }

    if (!input.type) {
      throw new BadRequestException('El tipo es obligatorio');
    }
  }

  validateLedgerWriteAccess(profile: UserProfile) {
    if (profile.type !== UserProfileType.customer) {
      throw new BadRequestException(
        'Solo se pueden registrar movimientos para perfiles de cliente',
      );
    }

    if (
      profile.status === UserProfileStatus.inactive ||
      profile.status === UserProfileStatus.deleted
    ) {
      throw new BadRequestException('La cuenta corriente está deshabilitada');
    }

    if (profile.unassignedAt) {
      throw new BadRequestException('La cuenta corriente está deshabilitada');
    }
  }

  validateCompanyFundingInput(input: {
    companyId: string;
    companyLedgerId: string | null | undefined;
    amount: number;
    note: string;
  }) {
    if (!input.companyId) {
      throw new BadRequestException('El `companyId` es obligatorio');
    }

    if (!input.companyLedgerId) {
      throw new BadRequestException(
        'La cuenta corriente de la empresa no está configurada',
      );
    }

    if (!Number.isInteger(input.amount) || input.amount <= 0) {
      throw new BadRequestException(
        'El monto tiene que ser un entero positivo',
      );
    }

    if (!input.note.trim()) {
      throw new BadRequestException('La nota es obligatoria');
    }
  }

  validateCreditsUsage(input: {
    requestedCreditsUsed?: number;
    customerLedgerId?: string | null;
    availableBalance: number;
    total: number;
  }): number {
    if (!input.requestedCreditsUsed) {
      return 0;
    }

    if (!input.customerLedgerId) {
      throw new BadRequestException(
        'Necesitás una billetera MOVE activa para pagar con créditos',
      );
    }

    const normalizedRequestedCredits = Number(input.requestedCreditsUsed);

    if (
      !Number.isFinite(normalizedRequestedCredits) ||
      !Number.isInteger(normalizedRequestedCredits)
    ) {
      throw new BadRequestException(
        'Los créditos a usar tienen que ser un número entero',
      );
    }

    if (normalizedRequestedCredits <= 0) {
      throw new BadRequestException(
        'Los créditos a usar tienen que ser mayores a cero',
      );
    }

    const maxApplicableCredits = pesosToCredits(input.total, 'floor');
    if (normalizedRequestedCredits > maxApplicableCredits) {
      throw new BadRequestException(
        'No podés usar más créditos que el total de la orden',
      );
    }

    if (normalizedRequestedCredits > input.availableBalance) {
      throw new BadRequestException(
        'No podés usar más créditos que los que tenés disponibles',
      );
    }

    return normalizedRequestedCredits;
  }

  calculateEmployeeBalance(entries: LedgerEntry[]) {
    return entries.reduce((balance, entry) => {
      switch (entry.type) {
        case LedgerEntryType.grant:
        case LedgerEntryType.manual_adjustment:
          return balance + entry.amount;
        case LedgerEntryType.redemption:
        case LedgerEntryType.expiration_return:
          return balance - entry.amount;
        case LedgerEntryType.funding:
          return balance;
        default:
          return balance;
      }
    }, 0);
  }

  calculateCompanyBalance(entries: LedgerEntry[]) {
    return entries.reduce((balance, entry) => {
      switch (entry.type) {
        case LedgerEntryType.funding:
        case LedgerEntryType.expiration_return:
        case LedgerEntryType.manual_adjustment:
          return balance + entry.amount;
        case LedgerEntryType.grant:
          return balance - entry.amount;
        case LedgerEntryType.redemption:
          return balance;
        default:
          return balance;
      }
    }, 0);
  }
}
