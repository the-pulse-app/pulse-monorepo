import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { LedgerEntryType } from '@prisma/client';
import { randomUUID } from 'crypto';
import type { RequestUser } from '@/auth/types/request-user.interface';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';
import { GetCompanyBalanceUseCase } from '@/ledger/application/use-cases/get-company-balance.use-case';
import { AppendLedgerEntryUseCase } from '@/ledger/application/use-cases/append-ledger-entry.use-case';
import { ResolveCompanyLedgerScopeUseCase } from '@/ledger/application/use-cases/resolve-company-ledger-scope.use-case';

type DistributionRecipientInput = {
  profileId: string;
  amount: number;
};

type DistributeCompanyCreditsInput = {
  user: RequestUser;
  recipients: DistributionRecipientInput[];
  message?: string;
};

@Injectable()
export class DistributeCompanyCreditsUseCase {
  constructor(
    private readonly resolveCompanyLedgerScopeUseCase: ResolveCompanyLedgerScopeUseCase,
    private readonly companyRepository: CompanyRepositoryInterface,
    private readonly getCompanyBalanceUseCase: GetCompanyBalanceUseCase,
    private readonly appendLedgerEntryUseCase: AppendLedgerEntryUseCase,
  ) {}

  async execute(input: DistributeCompanyCreditsInput) {
    if (!input.recipients.length) {
      throw new BadRequestException(
        'Tenés que indicar al menos un destinatario.',
      );
    }

    const { companyId } = this.resolveCompanyLedgerScopeUseCase.execute({
      user: input.user,
    });

    const employees =
      await this.companyRepository.findEmployeeProfiles(companyId);
    const employeeById = new Map(
      employees.map((employee) => [employee.id, employee]),
    );
    const uniqueProfileIds = new Set<string>();
    let totalAmount = 0;

    for (const recipient of input.recipients) {
      if (!Number.isInteger(recipient.amount) || recipient.amount <= 0) {
        throw new BadRequestException(
          'Los montos de los destinatarios tienen que ser números enteros positivos.',
        );
      }

      if (uniqueProfileIds.has(recipient.profileId)) {
        throw new BadRequestException(
          'No podés repetir destinatarios en la misma distribución.',
        );
      }

      uniqueProfileIds.add(recipient.profileId);
      totalAmount += recipient.amount;

      if (!employeeById.has(recipient.profileId)) {
        throw new ForbiddenException(
          'Solo podés distribuir créditos a empleados de tu propia empresa.',
        );
      }
    }

    const companyLedger =
      await this.getCompanyBalanceUseCase.execute(companyId);

    if (totalAmount > companyLedger.balance) {
      throw new BadRequestException(
        'No tenés saldo suficiente en la empresa para hacer esta distribución.',
      );
    }

    const distributionId = randomUUID();
    const entriesToCreate = input.recipients.map((recipient) => {
      const employee = employeeById.get(recipient.profileId)!;

      if (!employee.ledgerId) {
        throw new BadRequestException(
          `El empleado ${employee.id} no tiene un ledger asignado.`,
        );
      }

      return {
        ledgerId: employee.ledgerId,
        companyId,
        profileId: employee.id,
        type: LedgerEntryType.grant,
        amount: recipient.amount,
        referenceType: 'company_distribution',
        referenceId: distributionId,
        metadata: {
          message: input.message ?? null,
          distributionId,
        },
      };
    });

    const createdEntries =
      await this.appendLedgerEntryUseCase.executeMany(entriesToCreate);

    const updatedCompanyLedger =
      await this.getCompanyBalanceUseCase.execute(companyId);

    return {
      companyId,
      balance: updatedCompanyLedger.balance,
      entries: createdEntries,
    };
  }
}
