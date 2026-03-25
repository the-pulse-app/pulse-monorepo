import {
  useCompanyAdminControllerFindCurrentEmployerEmployees,
  getCompanyAdminControllerFindEmployeesQueryOptions,
  getLedgerAdminControllerGetCompanyLedgerQueryOptions,
  useCompanyAdminControllerFindAll,
  useLedgerAdminControllerGetCompanyLedger,
  useProfileAdminControllerGetMyProfile,
  type CompanyLedgerResponseDto,
  type UserSearchResponseDto,
} from '@pulse/api-client/react';
import { useQueries } from '@tanstack/react-query';
import { useMemo } from 'react';

import { buildEmployerEmployees } from '@/lib/employer-move';

export function useMoveProgramData() {
  const profileQuery = useProfileAdminControllerGetMyProfile();
  const isAdmin = profileQuery.data?.type === 'admin';
  const isEmployer = profileQuery.data?.type === 'employer';

  const companiesQuery = useCompanyAdminControllerFindAll({
    query: {
      enabled: isAdmin,
    },
  });

  const employerEmployeesQuery =
    useCompanyAdminControllerFindCurrentEmployerEmployees({
      query: {
        enabled: isEmployer,
      },
    });

  const employerLedgerQuery = useLedgerAdminControllerGetCompanyLedger(
    {},
    {
      query: {
        enabled: isEmployer,
      },
    },
  );

  const companies = companiesQuery.data ?? [];
  const companyIds = companies.map((company) => company.id);
  const companyNamesById = useMemo(
    () =>
      Object.fromEntries(
        companies.map((company) => [company.id, company.name]),
      ),
    [companies],
  );

  const adminEmployeeQueries = useQueries({
    queries: companyIds.map((companyId) =>
      getCompanyAdminControllerFindEmployeesQueryOptions(companyId, {
        query: {
          enabled: isAdmin,
        },
      }),
    ),
  });

  const adminLedgerQueries = useQueries({
    queries: companyIds.map((companyId) =>
      getLedgerAdminControllerGetCompanyLedgerQueryOptions(
        { companyId },
        {
          query: {
            enabled: isAdmin,
          },
        },
      ),
    ),
  });

  const adminEmployees = useMemo(
    () =>
      adminEmployeeQueries.flatMap((query, index) => {
        const companyId = companyIds[index] ?? null;
        return (query.data ?? []).map((employee) => ({
          ...employee,
          companyId: employee.companyId ?? companyId,
        }));
      }),
    [adminEmployeeQueries, companyIds],
  );

  const adminLedger = useMemo<CompanyLedgerResponseDto | undefined>(() => {
    const ledgers = adminLedgerQueries
      .map((query) => query.data)
      .filter((ledger): ledger is CompanyLedgerResponseDto => Boolean(ledger));

    if (!ledgers.length) {
      return undefined;
    }

    return {
      companyId: 'all-companies',
      balance: ledgers.reduce((total, ledger) => total + ledger.balance, 0),
      entries: ledgers
        .flatMap((ledger) => ledger.entries)
        .sort(
          (left, right) =>
            new Date(right.createdAt).getTime() -
            new Date(left.createdAt).getTime(),
        ),
    };
  }, [adminLedgerQueries]);

  const employeesSource: UserSearchResponseDto[] = isAdmin
    ? adminEmployees
    : (employerEmployeesQuery.data ?? []);
  const ledger = isAdmin ? adminLedger : employerLedgerQuery.data;

  const employees = useMemo(
    () => buildEmployerEmployees(employeesSource, ledger, companyNamesById),
    [companyNamesById, employeesSource, ledger],
  );

  const isPending =
    profileQuery.isPending ||
    (isAdmin &&
      (companiesQuery.isPending ||
        adminEmployeeQueries.some((query) => query.isPending) ||
        adminLedgerQueries.some((query) => query.isPending))) ||
    (isEmployer &&
      (employerEmployeesQuery.isPending || employerLedgerQuery.isPending));

  return {
    profileData: profileQuery.data,
    isAdmin,
    isEmployer,
    companies,
    companyIds,
    companyNamesById,
    employees,
    ledger,
    entries: ledger?.entries ?? [],
    isPending,
    employerEmployeesQuery,
    employerLedgerQuery,
  };
}
