import type {
  ActivityResponseDto,
  CompanyLedgerResponseDto,
  LedgerEntryResponseDto,
  UserSearchResponseDto,
} from '@pulse/api-client/react';
import { pesosToCredits } from '@/utils/credits';

export type EmployerEmployeeStatus = 'Healthy' | 'Low' | 'At risk';

export type EmployerEmployeeView = {
  id: string;
  name: string;
  email: string;
  isInvitePending: boolean;
  avatar: string | null;
  companyId: string | null;
  companyName: string | null;
  balance: number;
  status: EmployerEmployeeStatus;
  lastActivity: string;
  lastActivityAt: string | null;
  history: LedgerEntryResponseDto[];
};

export function formatLedgerEntryLabel(entry: LedgerEntryResponseDto) {
  switch (entry.type) {
    case 'grant':
      return 'Asignación de créditos';
    case 'redemption':
      return 'Canje realizado';
    case 'expiration_return':
      return 'Retorno por expiración';
    case 'funding':
      return 'Fondeo de empresa';
    case 'manual_adjustment':
      return 'Ajuste manual';
    default:
      return 'Movimiento';
  }
}

export function formatLedgerEntryAmount(
  entry: LedgerEntryResponseDto,
  scope: 'company' | 'employee',
) {
  const isPositiveForCompany =
    entry.type === 'funding' ||
    entry.type === 'expiration_return' ||
    entry.type === 'manual_adjustment';
  const isPositiveForEmployee =
    entry.type === 'grant' || entry.type === 'manual_adjustment';

  const signedAmount =
    scope === 'company'
      ? isPositiveForCompany
        ? entry.amount
        : -entry.amount
      : isPositiveForEmployee
        ? entry.amount
        : -entry.amount;

  return `${signedAmount > 0 ? '+' : ''}${signedAmount} créditos`;
}

export function formatEntryDate(value: string) {
  return new Date(value).toLocaleString('es-AR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function deriveEmployeeStatus(balance: number): EmployerEmployeeStatus {
  if (balance <= 0) {
    return 'At risk';
  }

  if (balance <= 20) {
    return 'Low';
  }

  return 'Healthy';
}

export function buildEmployerEmployees(
  employees: UserSearchResponseDto[],
  ledger: CompanyLedgerResponseDto | undefined,
  companyNamesById: Record<string, string> = {},
): EmployerEmployeeView[] {
  const entries = ledger?.entries ?? [];

  return employees
    .map((employee) => {
      const history = entries
        .filter((entry) => entry.profileId === employee.profileId)
        .sort(
          (left, right) =>
            new Date(right.createdAt).getTime() -
            new Date(left.createdAt).getTime(),
        );

      const balance = history.reduce((total, entry) => {
        switch (entry.type) {
          case 'grant':
          case 'manual_adjustment':
            return total + entry.amount;
          case 'redemption':
          case 'expiration_return':
            return total - entry.amount;
          default:
            return total;
        }
      }, 0);

      const latestEntry = history[0];

      return {
        id: employee.profileId,
        name: employee.name || employee.email,
        email: employee.email,
        isInvitePending: employee.isInvitePending,
        avatar: employee.avatar ?? null,
        companyId: employee.companyId ?? null,
        companyName: employee.companyId
          ? (companyNamesById[employee.companyId] ?? null)
          : null,
        balance,
        status: deriveEmployeeStatus(balance),
        lastActivity: latestEntry
          ? formatLedgerEntryLabel(latestEntry)
          : 'Sin movimientos todavía',
        lastActivityAt: latestEntry?.createdAt ?? null,
        history: history.slice(0, 5),
      };
    })
    .sort((left, right) => left.name.localeCompare(right.name, 'es'));
}

export function getExperienceCredits(activity: ActivityResponseDto) {
  const cheapestPaidAccess = activity.sellables
    .filter(
      (sellable) => sellable.type === 'access' && !sellable.isClaimableFree,
    )
    .reduce<ActivityResponseDto['sellables'][number] | null>(
      (cheapest, sellable) => {
        const price = Number(sellable.price);
        if (!Number.isFinite(price)) {
          return cheapest;
        }

        if (!cheapest) {
          return sellable;
        }

        return price < Number(cheapest.price) ? sellable : cheapest;
      },
      null,
    );

  if (!cheapestPaidAccess) {
    return null;
  }

  const price = Number(cheapestPaidAccess.price);
  return Number.isFinite(price) ? pesosToCredits(price, 'display') : null;
}

export function getExperienceCapacity(activity: ActivityResponseDto) {
  const quantities = activity.sellables
    .map((sellable) => sellable.quantity)
    .filter((value) => typeof value === 'number');

  if (!quantities.length) {
    return null;
  }

  return quantities.reduce((total, value) => total + value, 0);
}
