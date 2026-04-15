import {
  useCompanyAdminControllerBulkCreateInvites,
  getCompanyAdminControllerFindEmployeesQueryKey,
  getCompanyAdminControllerFindEmployersQueryKey,
  getCompanyAdminControllerFindAllQueryKey,
  getCompanyAdminControllerFindOneQueryKey,
  getLedgerAdminControllerGetCompanyLedgerQueryKey,
  getUserAdminControllerSearchQueryKey,
  useCompanyAdminControllerAssignEmployee,
  useCompanyAdminControllerAssignEmployer,
  useCompanyAdminControllerCreateInvite,
  useCompanyAdminControllerCreate,
  useCompanyAdminControllerFindAll,
  useCompanyAdminControllerFindEmployees,
  useCompanyAdminControllerFindEmployers,
  useCompanyAdminControllerFindOne,
  useCompanyAdminControllerResendInvite,
  useCompanyAdminControllerRevokeInvite,
  useCompanyAdminControllerUnassignEmployee,
  useCompanyAdminControllerUnassignEmployer,
  useCompanyAdminControllerUpdate,
  useLedgerAdminControllerCreateCompanyFunding,
  useLedgerAdminControllerGetCompanyLedger,
  useProfileAdminControllerGetMyProfile,
  useUserAdminControllerSearch,
} from '@pulse/api-client/react';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  Building2,
  Plus,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/PageHeader';
import { ProfileInviteDialog } from '@/components/ProfileInviteDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { getApiErrorMessage } from '@/lib/api-error';
import { SurfaceCard } from '@/pages/shared';

type CompanyFormState = {
  name: string;
  legalName: string;
  taxId: string;
  industry: string;
  employeeCount: string;
  creditExpirationDaysDefault: string;
  lowBalanceThresholdPercent: string;
  status: 'active' | 'inactive' | 'pending' | 'deleted';
};

type FundingFormState = {
  amount: string;
  note: string;
};

const emptyCreateForm = (): CompanyFormState => ({
  name: '',
  legalName: '',
  taxId: '',
  industry: '',
  employeeCount: '',
  creditExpirationDaysDefault: '60',
  lowBalanceThresholdPercent: '20',
  status: 'active',
});

const emptyFundingForm = (): FundingFormState => ({
  amount: '',
  note: '',
});

function formatCredits(amount: number) {
  return new Intl.NumberFormat('es-AR').format(amount);
}

function getLedgerEntryVisuals(entry: {
  type: string;
  amount: number;
  referenceType?: string | null;
}) {
  if (entry.type === 'funding') {
    return {
      label:
        entry.referenceType === 'manual_company_funding'
          ? 'Carga manual'
          : 'Funding',
      amountLabel: `+${formatCredits(entry.amount)}`,
      amountClass: 'text-emerald-300',
      iconClass: 'bg-emerald-500/12 text-emerald-300',
    };
  }

  if (entry.type === 'grant') {
    return {
      label: 'Asignación a empleados',
      amountLabel: `-${formatCredits(entry.amount)}`,
      amountClass: 'text-amber-300',
      iconClass: 'bg-amber-500/12 text-amber-300',
    };
  }

  if (entry.type === 'expiration_return') {
    return {
      label: 'Retorno por expiración',
      amountLabel: `+${formatCredits(entry.amount)}`,
      amountClass: 'text-sky-300',
      iconClass: 'bg-sky-500/12 text-sky-300',
    };
  }

  if (entry.type === 'manual_adjustment') {
    return {
      label: 'Ajuste manual',
      amountLabel: `${entry.amount > 0 ? '+' : ''}${formatCredits(entry.amount)}`,
      amountClass: 'text-white',
      iconClass: 'bg-white/10 text-white/80',
    };
  }

  return {
    label: entry.type,
    amountLabel: formatCredits(entry.amount),
    amountClass: 'text-white',
    iconClass: 'bg-white/10 text-white/80',
  };
}

function getLedgerNote(metadata: unknown) {
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
    return null;
  }

  const note = (metadata as Record<string, unknown>).note;
  return typeof note === 'string' && note.trim() ? note : null;
}

function getCompanyPageErrorMessage(error: unknown, fallback: string): string {
  return getApiErrorMessage(error) ?? fallback;
}

function toCompanyFormState(company: {
  name: string;
  legalName?: string | null;
  taxId?: string | null;
  industry?: string | null;
  employeeCount?: number | null;
  creditExpirationDaysDefault: number;
  lowBalanceThresholdPercent: number;
  status: 'active' | 'inactive' | 'pending' | 'deleted';
}): CompanyFormState {
  return {
    name: company.name,
    legalName: company.legalName ?? '',
    taxId: company.taxId ?? '',
    industry: company.industry ?? '',
    employeeCount:
      company.employeeCount === null || company.employeeCount === undefined
        ? ''
        : String(company.employeeCount),
    creditExpirationDaysDefault: String(company.creditExpirationDaysDefault),
    lowBalanceThresholdPercent: String(company.lowBalanceThresholdPercent),
    status: company.status,
  };
}

function normalizeCompanyPayload(form: CompanyFormState) {
  return {
    name: form.name.trim(),
    legalName: form.legalName.trim() || undefined,
    taxId: form.taxId.trim() || undefined,
    industry: form.industry.trim() || undefined,
    employeeCount:
      form.employeeCount.trim() === ''
        ? undefined
        : Number(form.employeeCount.trim()),
    creditExpirationDaysDefault: Number(form.creditExpirationDaysDefault),
    lowBalanceThresholdPercent: Number(form.lowBalanceThresholdPercent),
    status: form.status,
  };
}

function getStatusMeta(status: CompanyFormState['status']) {
  switch (status) {
    case 'active':
      return {
        label: 'Activa',
        className: 'bg-emerald-500/12 text-emerald-300',
      };
    case 'inactive':
      return {
        label: 'Inactiva',
        className: 'bg-white/10 text-white/70',
      };
    case 'pending':
      return {
        label: 'Pendiente',
        className: 'bg-amber-500/12 text-amber-300',
      };
    case 'deleted':
      return {
        label: 'Eliminada',
        className: 'bg-red-500/12 text-red-300',
      };
  }
}

function getProfileTypeMeta(type: string) {
  switch (type) {
    case 'employer':
      return {
        label: 'Employer',
        className: 'bg-sky-500/12 text-sky-300',
      };
    case 'customer':
      return {
        label: 'Customer',
        className: 'bg-emerald-500/12 text-emerald-300',
      };
    case 'organizer':
      return {
        label: 'Organizer',
        className: 'bg-violet-500/12 text-violet-300',
      };
    case 'ambassador':
      return {
        label: 'Ambassador',
        className: 'bg-amber-500/12 text-amber-300',
      };
    case 'admin':
      return {
        label: 'Admin',
        className: 'bg-red-500/12 text-red-300',
      };
    default:
      return {
        label: type,
        className: 'bg-white/10 text-white/70',
      };
  }
}

function CompanyFormFields({
  form,
  setForm,
}: {
  form: CompanyFormState;
  setForm: React.Dispatch<React.SetStateAction<CompanyFormState>>;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="company-name">Nombre comercial</Label>
        <Input
          id="company-name"
          value={form.name}
          onChange={(event) =>
            setForm((current) => ({ ...current, name: event.target.value }))
          }
          className="border-white/10 bg-white/5 text-white"
          placeholder="Pulse MOVE"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="company-legal-name">Razón social</Label>
        <Input
          id="company-legal-name"
          value={form.legalName}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              legalName: event.target.value,
            }))
          }
          className="border-white/10 bg-white/5 text-white"
          placeholder="Pulse Move SA"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="company-tax-id">CUIT</Label>
        <Input
          id="company-tax-id"
          value={form.taxId}
          onChange={(event) =>
            setForm((current) => ({ ...current, taxId: event.target.value }))
          }
          className="border-white/10 bg-white/5 text-white"
          placeholder="30-12345678-9"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="company-industry">Industria</Label>
        <Input
          id="company-industry"
          value={form.industry}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              industry: event.target.value,
            }))
          }
          className="border-white/10 bg-white/5 text-white"
          placeholder="Benefits"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="company-employee-count">Cantidad de empleados</Label>
        <Input
          id="company-employee-count"
          type="number"
          min="0"
          value={form.employeeCount}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              employeeCount: event.target.value,
            }))
          }
          className="border-white/10 bg-white/5 text-white"
          placeholder="120"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="company-expiration">
          Expiración default de créditos
        </Label>
        <Input
          id="company-expiration"
          type="number"
          min="1"
          value={form.creditExpirationDaysDefault}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              creditExpirationDaysDefault: event.target.value,
            }))
          }
          className="border-white/10 bg-white/5 text-white"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="company-threshold">Threshold saldo bajo (%)</Label>
        <Input
          id="company-threshold"
          type="number"
          min="0"
          max="100"
          value={form.lowBalanceThresholdPercent}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              lowBalanceThresholdPercent: event.target.value,
            }))
          }
          className="border-white/10 bg-white/5 text-white"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="company-status">Estado</Label>
        <Select
          value={form.status}
          onValueChange={(value: CompanyFormState['status']) =>
            setForm((current) => ({ ...current, status: value }))
          }
        >
          <SelectTrigger
            id="company-status"
            className="border-white/10 bg-white/5 text-white"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Activa</SelectItem>
            <SelectItem value="inactive">Inactiva</SelectItem>
            <SelectItem value="pending">Pendiente</SelectItem>
            <SelectItem value="deleted">Eliminada</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export function Companies() {
  const params = useParams({ strict: false });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: profileData, isPending: profilePending } =
    useProfileAdminControllerGetMyProfile();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [fundingDialogOpen, setFundingDialogOpen] = useState(false);
  const [createForm, setCreateForm] =
    useState<CompanyFormState>(emptyCreateForm());
  const [editForm, setEditForm] = useState<CompanyFormState>(emptyCreateForm());
  const [fundingForm, setFundingForm] =
    useState<FundingFormState>(emptyFundingForm());
  const [inviteDialogMode, setInviteDialogMode] = useState<
    'employee' | 'employer' | 'both' | null
  >(null);
  const [profileSearch, setProfileSearch] = useState('');
  const deferredProfileSearch = useDeferredValue(profileSearch.trim());
  const selectedCompanyId =
    typeof params.companyId === 'string' ? params.companyId : null;

  const companiesQuery = useCompanyAdminControllerFindAll();
  const selectedCompanyQuery = useCompanyAdminControllerFindOne(
    selectedCompanyId ?? '',
    {
      query: {
        enabled: Boolean(selectedCompanyId),
      },
    },
  );
  const assignedEmployersQuery = useCompanyAdminControllerFindEmployers(
    selectedCompanyId ?? '',
    {
      query: {
        enabled: Boolean(selectedCompanyId),
      },
    },
  );
  const assignedEmployeesQuery = useCompanyAdminControllerFindEmployees(
    selectedCompanyId ?? '',
    {
      query: {
        enabled: Boolean(selectedCompanyId),
      },
    },
  );
  const companyLedgerQuery = useLedgerAdminControllerGetCompanyLedger(
    {
      companyId: selectedCompanyId ?? '',
    },
    {
      query: {
        enabled: Boolean(selectedCompanyId),
      },
    },
  );

  const canSearchProfiles = deferredProfileSearch.length >= 3;
  const profileSearchQuery = useUserAdminControllerSearch(
    {
      query: deferredProfileSearch,
      type: 'customer',
      excludeCompanyId: selectedCompanyId ?? undefined,
      limit: 12,
      page: 1,
    },
    {
      query: {
        enabled: canSearchProfiles && Boolean(selectedCompanyId),
      },
    },
  );

  const createCompany = useCompanyAdminControllerCreate();
  const updateCompany = useCompanyAdminControllerUpdate();
  const createInvite = useCompanyAdminControllerCreateInvite();
  const bulkCreateInvites = useCompanyAdminControllerBulkCreateInvites();
  const resendInvite = useCompanyAdminControllerResendInvite();
  const revokeInvite = useCompanyAdminControllerRevokeInvite();
  const assignEmployer = useCompanyAdminControllerAssignEmployer();
  const assignEmployee = useCompanyAdminControllerAssignEmployee();
  const unassignEmployer = useCompanyAdminControllerUnassignEmployer();
  const unassignEmployee = useCompanyAdminControllerUnassignEmployee();
  const createCompanyFunding = useLedgerAdminControllerCreateCompanyFunding();

  const selectedCompany = selectedCompanyQuery.data;
  const companies = useMemo(
    () => companiesQuery.data ?? [],
    [companiesQuery.data],
  );
  const assignedEmployers = useMemo(
    () => assignedEmployersQuery.data ?? [],
    [assignedEmployersQuery.data],
  );
  const assignedEmployees = useMemo(
    () => assignedEmployeesQuery.data ?? [],
    [assignedEmployeesQuery.data],
  );
  const companyLedger = companyLedgerQuery.data;

  useEffect(() => {
    if (!companies.length) {
      return;
    }

    if (
      !selectedCompanyId ||
      !companies.some((company) => company.id === selectedCompanyId)
    ) {
      void navigate({
        to: '/companies/$companyId',
        params: { companyId: companies[0].id },
        replace: true,
      });
    }
  }, [companies, navigate, selectedCompanyId]);

  useEffect(() => {
    if (selectedCompany) {
      setEditForm(toCompanyFormState(selectedCompany));
      setFundingForm(emptyFundingForm());
      setFundingDialogOpen(false);
    }
  }, [selectedCompany]);

  const selectedCompanyMeta = selectedCompany
    ? getStatusMeta(selectedCompany.status)
    : null;

  const profileResults = useMemo(
    () => profileSearchQuery.data ?? [],
    [profileSearchQuery.data],
  );

  async function refreshCompanyViews(companyId?: string) {
    await queryClient.invalidateQueries({
      queryKey: getCompanyAdminControllerFindAllQueryKey(),
    });

    if (companyId) {
      await queryClient.invalidateQueries({
        queryKey: getCompanyAdminControllerFindOneQueryKey(companyId),
      });
      await queryClient.invalidateQueries({
        queryKey: getCompanyAdminControllerFindEmployersQueryKey(companyId),
      });
      await queryClient.invalidateQueries({
        queryKey: getCompanyAdminControllerFindEmployeesQueryKey(companyId),
      });
      await queryClient.invalidateQueries({
        queryKey: getLedgerAdminControllerGetCompanyLedgerQueryKey({
          companyId,
        }),
      });
    }
  }

  async function refreshSearch() {
    if (!canSearchProfiles) {
      return;
    }

    await queryClient.invalidateQueries({
      queryKey: getUserAdminControllerSearchQueryKey({
        query: deferredProfileSearch,
        type: 'customer',
        excludeCompanyId: selectedCompanyId ?? undefined,
        limit: 12,
        page: 1,
      }),
    });
  }

  if (profilePending) {
    return (
      <div className="space-y-4">
        <PageHeader title="Empresas" description="Validando permisos..." />
      </div>
    );
  }

  if (profileData?.type !== 'admin') {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Empresas"
          description="Este espacio requiere un perfil admin activo en backend."
        />
      </div>
    );
  }

  if (companiesQuery.error) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Empresas"
          description="No se pudieron cargar las empresas."
        />
        <Button onClick={() => companiesQuery.refetch()}>Reintentar</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Empresas"
        description="Administra compañías de Pulse Credits, configura defaults y asocia perfiles existentes al contexto de una empresa."
        actions={
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-full bg-primary px-5 text-black hover:bg-primary/90">
                Nueva empresa
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl border-white/10 bg-[#111111] text-white">
              <DialogHeader>
                <DialogTitle>Crear empresa</DialogTitle>
              </DialogHeader>

              <div className="space-y-6">
                <CompanyFormFields form={createForm} setForm={setCreateForm} />

                <div className="flex justify-end gap-3">
                  <Button
                    variant="outline"
                    className="border-white/10 bg-transparent text-white"
                    onClick={() => setCreateDialogOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    className="bg-primary text-black hover:bg-primary/90"
                    disabled={createCompany.isPending}
                    onClick={async () => {
                      const payload = normalizeCompanyPayload(createForm);

                      if (!payload.name) {
                        toast.error('El nombre de la empresa es obligatorio');
                        return;
                      }

                      try {
                        const response = await createCompany.mutateAsync({
                          data: payload,
                        });
                        const createdCompany =
                          'company' in response ? response.company : response;
                        await refreshCompanyViews(createdCompany.id);
                        await navigate({
                          to: '/companies/$companyId',
                          params: { companyId: createdCompany.id },
                        });
                        setCreateForm(emptyCreateForm());
                        setCreateDialogOpen(false);
                        toast.success('Empresa creada');
                      } catch (error) {
                        toast.error(
                          getCompanyPageErrorMessage(
                            error,
                            'No se pudo crear la empresa',
                          ),
                        );
                      }
                    }}
                  >
                    {createCompany.isPending ? 'Creando...' : 'Crear empresa'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
        <Card>
          <CardContent className="p-0">
            <div className="border-b px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl border bg-muted/40 p-3">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Empresas</h2>
                  <p className="text-sm text-muted-foreground">
                    {companies.length} registradas
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              {companiesQuery.isPending ? (
                <div className="space-y-3">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <Skeleton key={index} className="h-12 w-full" />
                  ))}
                </div>
              ) : companies.length ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Empresa</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Defaults</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {companies.map((company) => {
                      const meta = getStatusMeta(company.status);
                      const isSelected = company.id === selectedCompanyId;

                      return (
                        <TableRow
                          key={company.id}
                          className="cursor-pointer"
                          data-state={isSelected ? 'selected' : undefined}
                          onClick={() =>
                            navigate({
                              to: '/companies/$companyId',
                              params: { companyId: company.id },
                            })
                          }
                        >
                          <TableCell className="font-medium">
                            <div className="min-w-0">
                              <p className="truncate">{company.name}</p>
                              <p className="truncate text-xs text-muted-foreground">
                                {company.legalName ||
                                  company.taxId ||
                                  company.id}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={`rounded-full border-0 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${meta.className}`}
                            >
                              {meta.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            Expira en {company.creditExpirationDaysDefault}d ·
                            Low {company.lowBalanceThresholdPercent}%
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : (
                <div className="py-10 text-center text-sm text-muted-foreground">
                  No hay empresas creadas todavía.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <SurfaceCard>
          <CardContent className="p-0">
            {!selectedCompanyId ? (
              <div className="px-8 py-12 text-center text-white/55">
                Crea una empresa para empezar a administrarla.
              </div>
            ) : selectedCompanyQuery.isPending ? (
              <div className="px-8 py-12 text-center text-white/55">
                Cargando detalle de la empresa...
              </div>
            ) : selectedCompany ? (
              <>
                <div className="border-b border-white/8 px-6 py-5 sm:px-8">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <h2 className="text-2xl font-black tracking-tight text-white">
                          {selectedCompany.name}
                        </h2>
                        {selectedCompanyMeta ? (
                          <Badge
                            className={`rounded-full border-0 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${selectedCompanyMeta.className}`}
                          >
                            {selectedCompanyMeta.label}
                          </Badge>
                        ) : null}
                      </div>
                      <p className="mt-2 text-sm text-white/50">
                        ID {selectedCompany.id} · creada el{' '}
                        {new Date(selectedCompany.createdAt).toLocaleDateString(
                          'es-AR',
                        )}
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <Button
                        type="button"
                        className="bg-primary text-black hover:bg-primary/90"
                        onClick={() => setFundingDialogOpen(true)}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Agregar créditos
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-6 sm:px-8">
                  <Tabs defaultValue="general" className="space-y-6">
                    <TabsList className="h-auto rounded-2xl bg-white/5 p-1 text-white/60">
                      <TabsTrigger
                        value="general"
                        className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-black"
                      >
                        General
                      </TabsTrigger>
                      <TabsTrigger
                        value="assignments"
                        className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-black"
                      >
                        Asignaciones
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="general" className="mt-0">
                      <div className="space-y-6">
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            Editar empresa
                          </h3>
                          <p className="mt-1 text-sm text-white/50">
                            Ajusta los defaults operativos y los datos base de
                            la cuenta company.
                          </p>
                        </div>

                        <CompanyFormFields
                          form={editForm}
                          setForm={setEditForm}
                        />

                        <div className="flex justify-end">
                          <Button
                            className="bg-primary text-black hover:bg-primary/90"
                            disabled={updateCompany.isPending}
                            onClick={async () => {
                              const payload = normalizeCompanyPayload(editForm);

                              if (!payload.name) {
                                toast.error(
                                  'El nombre de la empresa es obligatorio',
                                );
                                return;
                              }

                              try {
                                await updateCompany.mutateAsync({
                                  id: selectedCompany.id,
                                  data: payload,
                                });
                                await refreshCompanyViews(selectedCompany.id);
                                toast.success('Empresa actualizada');
                              } catch (error) {
                                toast.error(
                                  getCompanyPageErrorMessage(
                                    error,
                                    'No se pudo actualizar la empresa',
                                  ),
                                );
                              }
                            }}
                          >
                            {updateCompany.isPending
                              ? 'Guardando...'
                              : 'Guardar cambios'}
                          </Button>
                        </div>

                        <div className="grid gap-4">
                          <Card>
                            <CardContent className="pt-6">
                              <div className="mb-4 flex items-center justify-between gap-3">
                                <div>
                                  <h3 className="text-base font-semibold text-white">
                                    Movimientos del ledger
                                  </h3>
                                  <p className="text-sm text-white/45">
                                    Historial del pool de créditos de la
                                    empresa.
                                  </p>
                                </div>
                                <Badge className="rounded-full border-0 bg-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/70">
                                  {companyLedger?.entries.length ?? 0}
                                </Badge>
                              </div>

                              {companyLedgerQuery.isPending ? (
                                <div className="space-y-3">
                                  {Array.from({ length: 4 }).map((_, index) => (
                                    <Skeleton
                                      key={index}
                                      className="h-16 w-full"
                                    />
                                  ))}
                                </div>
                              ) : companyLedgerQuery.error ? (
                                <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                                  {getCompanyPageErrorMessage(
                                    companyLedgerQuery.error,
                                    'No pudimos cargar el ledger de la empresa.',
                                  )}
                                </div>
                              ) : companyLedger?.entries.length ? (
                                <div className="space-y-3">
                                  {companyLedger.entries.map((entry) => {
                                    const visuals =
                                      getLedgerEntryVisuals(entry);
                                    const note = getLedgerNote(entry.metadata);

                                    return (
                                      <div
                                        key={entry.id}
                                        className="rounded-2xl border border-white/8 bg-white/5 px-4 py-4"
                                      >
                                        <div className="flex items-start gap-3">
                                          <div
                                            className={`rounded-2xl p-2 ${visuals.iconClass}`}
                                          >
                                            <ArrowDownLeft className="h-4 w-4" />
                                          </div>
                                          <div className="min-w-0 flex-1">
                                            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                              <div>
                                                <p className="text-sm font-semibold text-white">
                                                  {visuals.label}
                                                </p>
                                                <p className="mt-1 text-xs text-white/45">
                                                  {new Date(
                                                    entry.createdAt,
                                                  ).toLocaleString('es-AR')}
                                                  {entry.referenceType
                                                    ? ` · ${entry.referenceType}`
                                                    : ''}
                                                </p>
                                              </div>
                                              <p
                                                className={`text-sm font-semibold ${visuals.amountClass}`}
                                              >
                                                {visuals.amountLabel}
                                              </p>
                                            </div>
                                            {note ? (
                                              <p className="mt-3 text-sm text-white/65">
                                                {note}
                                              </p>
                                            ) : null}
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              ) : (
                                <div className="py-8 text-center text-sm text-muted-foreground">
                                  Todavía no hay movimientos en el ledger de
                                  esta empresa.
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="assignments" className="mt-0">
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <Label htmlFor="profile-search">
                            Buscar perfil existente por email
                          </Label>
                          <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                            <Input
                              id="profile-search"
                              value={profileSearch}
                              onChange={(event) =>
                                setProfileSearch(event.target.value)
                              }
                              className="border-white/10 bg-white/5 pl-10 text-white"
                              placeholder="sussy@empresa.com"
                            />
                          </div>
                          <p className="text-xs text-white/45">
                            Busca cualquier perfil existente y asígnalo a{' '}
                            <span className="font-semibold text-white/75">
                              {selectedCompany.name}
                            </span>
                            . La acción de employer convierte el perfil al tipo
                            `employer`.
                          </p>
                        </div>

                        <div className="grid gap-4 xl:grid-cols-2">
                          <Card>
                            <CardContent className="pt-6">
                              <div className="mb-4 flex items-center justify-between gap-3">
                                <div>
                                  <h3 className="text-base font-semibold text-white">
                                    Employers asignados
                                  </h3>
                                  <p className="text-sm text-white/45">
                                    Perfiles con rol employer dentro de esta
                                    empresa.
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge className="rounded-full border-0 bg-sky-500/12 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-sky-300">
                                    {assignedEmployers.length}
                                  </Badge>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    className="border-white/10 bg-transparent text-white hover:bg-white/5"
                                    onClick={() =>
                                      setInviteDialogMode('employer')
                                    }
                                  >
                                    Invitar employer
                                  </Button>
                                </div>
                              </div>

                              {assignedEmployersQuery.isPending ? (
                                <div className="space-y-3">
                                  {Array.from({ length: 3 }).map((_, index) => (
                                    <Skeleton
                                      key={index}
                                      className="h-12 w-full"
                                    />
                                  ))}
                                </div>
                              ) : assignedEmployers.length ? (
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead>Perfil</TableHead>
                                      <TableHead>Email</TableHead>
                                      <TableHead className="w-14 text-right">
                                        Acción
                                      </TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {assignedEmployers.map((profile) => (
                                      <TableRow key={profile.profileId}>
                                        <TableCell className="font-medium">
                                          <div className="flex items-center gap-2">
                                            <span>
                                              {profile.name || profile.email}
                                            </span>
                                            {profile.isInvitePending ? (
                                              <Badge className="rounded-full border-0 bg-amber-500/12 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300">
                                                Pendiente
                                              </Badge>
                                            ) : null}
                                          </div>
                                        </TableCell>
                                        <TableCell>{profile.email}</TableCell>
                                        <TableCell className="text-right">
                                          <div className="flex justify-end gap-2">
                                            {profile.isInvitePending ? (
                                              <>
                                                <Button
                                                  variant="outline"
                                                  className="border-white/10 bg-transparent text-white hover:bg-white/5"
                                                  disabled={
                                                    resendInvite.isPending
                                                  }
                                                  onClick={async () => {
                                                    try {
                                                      await resendInvite.mutateAsync(
                                                        {
                                                          companyId:
                                                            selectedCompany.id,
                                                          profileId:
                                                            profile.profileId,
                                                          params: {
                                                            inviteType:
                                                              'employer',
                                                          },
                                                        },
                                                      );
                                                      toast.success(
                                                        'Invitación reenviada',
                                                      );
                                                    } catch (error) {
                                                      toast.error(
                                                        getCompanyPageErrorMessage(
                                                          error,
                                                          'No se pudo reenviar la invitación',
                                                        ),
                                                      );
                                                    }
                                                  }}
                                                >
                                                  Reenviar
                                                </Button>
                                                <Button
                                                  variant="ghost"
                                                  size="icon"
                                                  className="h-8 w-8 text-white/65 hover:bg-white/10 hover:text-white"
                                                  disabled={
                                                    revokeInvite.isPending
                                                  }
                                                  onClick={async () => {
                                                    try {
                                                      await revokeInvite.mutateAsync(
                                                        {
                                                          companyId:
                                                            selectedCompany.id,
                                                          profileId:
                                                            profile.profileId,
                                                          params: {
                                                            inviteType:
                                                              'employer',
                                                          },
                                                        },
                                                      );
                                                      await refreshCompanyViews(
                                                        selectedCompany.id,
                                                      );
                                                      toast.success(
                                                        'Invitación revocada',
                                                      );
                                                    } catch (error) {
                                                      toast.error(
                                                        getCompanyPageErrorMessage(
                                                          error,
                                                          'No se pudo revocar la invitación',
                                                        ),
                                                      );
                                                    }
                                                  }}
                                                >
                                                  <X className="h-4 w-4" />
                                                </Button>
                                              </>
                                            ) : (
                                              <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-white/65 hover:bg-white/10 hover:text-white"
                                                disabled={
                                                  unassignEmployer.isPending
                                                }
                                                onClick={async () => {
                                                  try {
                                                    await unassignEmployer.mutateAsync(
                                                      {
                                                        id: selectedCompany.id,
                                                        profileId:
                                                          profile.profileId,
                                                      },
                                                    );
                                                    await refreshCompanyViews(
                                                      selectedCompany.id,
                                                    );
                                                    await refreshSearch();
                                                    toast.success(
                                                      'Employer removido de la empresa',
                                                    );
                                                  } catch (error) {
                                                    toast.error(
                                                      getCompanyPageErrorMessage(
                                                        error,
                                                        'No se pudo remover el employer',
                                                      ),
                                                    );
                                                  }
                                                }}
                                              >
                                                <X className="h-4 w-4" />
                                              </Button>
                                            )}
                                          </div>
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              ) : (
                                <div className="py-8 text-center text-sm text-muted-foreground">
                                  No hay employers asignados todavía.
                                </div>
                              )}
                            </CardContent>
                          </Card>

                          <Card>
                            <CardContent className="pt-6">
                              <div className="mb-4 flex items-center justify-between gap-3">
                                <div>
                                  <h3 className="text-base font-semibold text-white">
                                    Employees asignados
                                  </h3>
                                  <p className="text-sm text-white/45">
                                    Customers ya vinculados a esta empresa.
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge className="rounded-full border-0 bg-emerald-500/12 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
                                    {assignedEmployees.length}
                                  </Badge>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    className="border-white/10 bg-transparent text-white hover:bg-white/5"
                                    onClick={() =>
                                      setInviteDialogMode('employee')
                                    }
                                  >
                                    Invitar employee
                                  </Button>
                                </div>
                              </div>

                              {assignedEmployeesQuery.isPending ? (
                                <div className="space-y-3">
                                  {Array.from({ length: 3 }).map((_, index) => (
                                    <Skeleton
                                      key={index}
                                      className="h-12 w-full"
                                    />
                                  ))}
                                </div>
                              ) : assignedEmployees.length ? (
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead>Perfil</TableHead>
                                      <TableHead>Email</TableHead>
                                      <TableHead className="w-14 text-right">
                                        Acción
                                      </TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {assignedEmployees.map((profile) => (
                                      <TableRow key={profile.profileId}>
                                        <TableCell className="font-medium">
                                          <div className="flex items-center gap-2">
                                            <span>
                                              {profile.name || profile.email}
                                            </span>
                                            {profile.isInvitePending ? (
                                              <Badge className="rounded-full border-0 bg-amber-500/12 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300">
                                                Pendiente
                                              </Badge>
                                            ) : null}
                                          </div>
                                        </TableCell>
                                        <TableCell>{profile.email}</TableCell>
                                        <TableCell className="text-right">
                                          <div className="flex justify-end gap-2">
                                            {profile.isInvitePending ? (
                                              <>
                                                <Button
                                                  variant="outline"
                                                  className="border-white/10 bg-transparent text-white hover:bg-white/5"
                                                  disabled={
                                                    resendInvite.isPending
                                                  }
                                                  onClick={async () => {
                                                    try {
                                                      await resendInvite.mutateAsync(
                                                        {
                                                          companyId:
                                                            selectedCompany.id,
                                                          profileId:
                                                            profile.profileId,
                                                          params: {
                                                            inviteType:
                                                              'employee',
                                                          },
                                                        },
                                                      );
                                                      toast.success(
                                                        'Invitación reenviada',
                                                      );
                                                    } catch (error) {
                                                      toast.error(
                                                        getCompanyPageErrorMessage(
                                                          error,
                                                          'No se pudo reenviar la invitación',
                                                        ),
                                                      );
                                                    }
                                                  }}
                                                >
                                                  Reenviar
                                                </Button>
                                                <Button
                                                  variant="ghost"
                                                  size="icon"
                                                  className="h-8 w-8 text-white/65 hover:bg-white/10 hover:text-white"
                                                  disabled={
                                                    revokeInvite.isPending
                                                  }
                                                  onClick={async () => {
                                                    try {
                                                      await revokeInvite.mutateAsync(
                                                        {
                                                          companyId:
                                                            selectedCompany.id,
                                                          profileId:
                                                            profile.profileId,
                                                          params: {
                                                            inviteType:
                                                              'employee',
                                                          },
                                                        },
                                                      );
                                                      await refreshCompanyViews(
                                                        selectedCompany.id,
                                                      );
                                                      toast.success(
                                                        'Invitación revocada',
                                                      );
                                                    } catch (error) {
                                                      toast.error(
                                                        getCompanyPageErrorMessage(
                                                          error,
                                                          'No se pudo revocar la invitación',
                                                        ),
                                                      );
                                                    }
                                                  }}
                                                >
                                                  <X className="h-4 w-4" />
                                                </Button>
                                              </>
                                            ) : (
                                              <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-white/65 hover:bg-white/10 hover:text-white"
                                                disabled={
                                                  unassignEmployee.isPending
                                                }
                                                onClick={async () => {
                                                  try {
                                                    await unassignEmployee.mutateAsync(
                                                      {
                                                        id: selectedCompany.id,
                                                        profileId:
                                                          profile.profileId,
                                                      },
                                                    );
                                                    await refreshCompanyViews(
                                                      selectedCompany.id,
                                                    );
                                                    await refreshSearch();
                                                    toast.success(
                                                      'Employee removido de la empresa',
                                                    );
                                                  } catch (error) {
                                                    toast.error(
                                                      getCompanyPageErrorMessage(
                                                        error,
                                                        'No se pudo remover el employee',
                                                      ),
                                                    );
                                                  }
                                                }}
                                              >
                                                <X className="h-4 w-4" />
                                              </Button>
                                            )}
                                          </div>
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              ) : (
                                <div className="py-8 text-center text-sm text-muted-foreground">
                                  No hay employees asignados todavía.
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        </div>

                        <Card>
                          <CardContent className="pt-6">
                            {!canSearchProfiles ? (
                              <div className="py-10 text-center text-sm text-muted-foreground">
                                Escribe al menos 3 caracteres para buscar
                                perfiles.
                              </div>
                            ) : profileSearchQuery.isPending ? (
                              <div className="space-y-3">
                                {Array.from({ length: 4 }).map((_, index) => (
                                  <Skeleton
                                    key={index}
                                    className="h-12 w-full"
                                  />
                                ))}
                              </div>
                            ) : profileResults.length ? (
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>Perfil</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Tipo</TableHead>
                                    <TableHead className="text-right">
                                      Acción
                                    </TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {profileResults.map((profile) => {
                                    const typeMeta = getProfileTypeMeta(
                                      profile.type,
                                    );
                                    const isAssignable =
                                      !profile.companyId ||
                                      !!profile.unassignedAt;
                                    const canAssignEmployer = isAssignable;
                                    const canAssignEmployee = isAssignable;

                                    return (
                                      <TableRow key={profile.profileId}>
                                        <TableCell className="font-medium">
                                          {profile.name || profile.email}
                                        </TableCell>
                                        <TableCell>{profile.email}</TableCell>
                                        <TableCell>
                                          <Badge
                                            className={`rounded-full border-0 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${typeMeta.className}`}
                                          >
                                            {typeMeta.label}
                                          </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                          <div className="flex flex-wrap justify-end gap-2">
                                            <Button
                                              variant="outline"
                                              className="border-white/10 bg-transparent text-white hover:bg-white/5"
                                              disabled={
                                                !canAssignEmployee ||
                                                assignEmployee.isPending
                                              }
                                              onClick={async () => {
                                                try {
                                                  await assignEmployee.mutateAsync(
                                                    {
                                                      id: selectedCompany.id,
                                                      data: {
                                                        profileId:
                                                          profile.profileId,
                                                      },
                                                    },
                                                  );
                                                  await refreshCompanyViews(
                                                    selectedCompany.id,
                                                  );
                                                  await refreshSearch();
                                                  toast.success(
                                                    'Perfil asignado como employee',
                                                  );
                                                } catch (error) {
                                                  toast.error(
                                                    getCompanyPageErrorMessage(
                                                      error,
                                                      'No se pudo asignar como employee',
                                                    ),
                                                  );
                                                }
                                              }}
                                            >
                                              <Users className="mr-2 h-4 w-4" />
                                              Asignar employee
                                            </Button>

                                            <Button
                                              className="bg-primary text-black hover:bg-primary/90"
                                              disabled={
                                                !canAssignEmployer ||
                                                assignEmployer.isPending
                                              }
                                              onClick={async () => {
                                                try {
                                                  await assignEmployer.mutateAsync(
                                                    {
                                                      id: selectedCompany.id,
                                                      data: {
                                                        profileId:
                                                          profile.profileId,
                                                      },
                                                    },
                                                  );
                                                  await refreshCompanyViews(
                                                    selectedCompany.id,
                                                  );
                                                  await refreshSearch();
                                                  toast.success(
                                                    'Perfil asignado como employer',
                                                  );
                                                } catch (error) {
                                                  toast.error(
                                                    getCompanyPageErrorMessage(
                                                      error,
                                                      'No se pudo asignar como employer',
                                                    ),
                                                  );
                                                }
                                              }}
                                            >
                                              <UserPlus className="mr-2 h-4 w-4" />
                                              Asignar employer
                                            </Button>
                                          </div>
                                        </TableCell>
                                      </TableRow>
                                    );
                                  })}
                                </TableBody>
                              </Table>
                            ) : (
                              <div className="py-10 text-center text-sm text-muted-foreground">
                                No se encontraron perfiles para esa búsqueda.
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>

                <Dialog
                  open={fundingDialogOpen}
                  onOpenChange={setFundingDialogOpen}
                >
                  <DialogContent className="max-w-2xl border-white/10 bg-[#111111] text-white">
                    <DialogHeader>
                      <DialogTitle>Agregar créditos al pool</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-6">
                      <div className="rounded-2xl border border-white/8 bg-white/5 px-4 py-4">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-white/35">
                          Empresa
                        </p>
                        <p className="mt-2 text-lg font-semibold text-white">
                          {selectedCompany.name}
                        </p>
                        <p className="mt-1 text-sm text-white/45">
                          Saldo actual:{' '}
                          <span className="font-semibold text-white">
                            {formatCredits(companyLedger?.balance ?? 0)}
                          </span>{' '}
                          créditos
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="company-funding-amount">Créditos</Label>
                        <Input
                          id="company-funding-amount"
                          type="number"
                          min="1"
                          value={fundingForm.amount}
                          onChange={(event) =>
                            setFundingForm((current) => ({
                              ...current,
                              amount: event.target.value,
                            }))
                          }
                          className="border-white/10 bg-white/5 text-white"
                          placeholder="250"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="company-funding-note">
                          Nota de auditoría
                        </Label>
                        <Textarea
                          id="company-funding-note"
                          value={fundingForm.note}
                          onChange={(event) =>
                            setFundingForm((current) => ({
                              ...current,
                              note: event.target.value,
                            }))
                          }
                          className="min-h-[140px] border-white/10 bg-white/5 text-white placeholder:text-white/25"
                          placeholder="Aprobado por finanzas para distribución mensual."
                        />
                      </div>

                      <div className="flex justify-end gap-3">
                        <Button
                          variant="outline"
                          className="border-white/10 bg-transparent text-white hover:bg-white/5"
                          onClick={() => setFundingDialogOpen(false)}
                        >
                          Cancelar
                        </Button>
                        <Button
                          className="bg-primary text-black hover:bg-primary/90"
                          disabled={createCompanyFunding.isPending}
                          onClick={async () => {
                            const amount = Number(fundingForm.amount.trim());
                            const note = fundingForm.note.trim();

                            if (!Number.isInteger(amount) || amount <= 0) {
                              toast.error(
                                'Ingresa una cantidad entera de créditos mayor a 0',
                              );
                              return;
                            }

                            if (!note) {
                              toast.error(
                                'La nota de auditoría es obligatoria',
                              );
                              return;
                            }

                            try {
                              await createCompanyFunding.mutateAsync({
                                data: {
                                  companyId: selectedCompany.id,
                                  amount,
                                  note,
                                },
                              });
                              setFundingForm(emptyFundingForm());
                              setFundingDialogOpen(false);
                              await refreshCompanyViews(selectedCompany.id);
                              toast.success(
                                'Carga manual registrada en el ledger',
                              );
                            } catch (error) {
                              toast.error(
                                getCompanyPageErrorMessage(
                                  error,
                                  'No se pudo registrar la carga manual',
                                ),
                              );
                            }
                          }}
                        >
                          {createCompanyFunding.isPending
                            ? 'Registrando...'
                            : 'Registrar carga'}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                <ProfileInviteDialog
                  open={inviteDialogMode !== null}
                  onOpenChange={(open) => {
                    if (!open) {
                      setInviteDialogMode(null);
                    }
                  }}
                  title="Invitar perfiles"
                  description={`Envía invitaciones por email para ${selectedCompany.name}.`}
                  sections={[
                    ...(inviteDialogMode !== 'employee'
                      ? [
                          {
                            id: 'employer',
                            title: 'Employers',
                            description:
                              'Crea un perfil employer pendiente y envía el acceso por email.',
                            emailPlaceholder: 'employer@empresa.com',
                            submitLabel: 'Enviar invitación',
                            submitPending: createInvite.isPending,
                            uploadPending: bulkCreateInvites.isPending,
                            submitSuccessMessage:
                              'Invitación de employer enviada',
                            uploadSuccessMessage: 'CSV de employers procesado',
                            submitErrorMessage:
                              'No se pudo enviar la invitación de employer',
                            uploadErrorMessage:
                              'No se pudo procesar el CSV de employers',
                            onSubmit: async (payload) => {
                              await createInvite.mutateAsync({
                                companyId: selectedCompany.id,
                                data: {
                                  ...payload,
                                  inviteType: 'employer',
                                },
                              });
                              await refreshCompanyViews(selectedCompany.id);
                            },
                            onUpload: async (file) => {
                              await bulkCreateInvites.mutateAsync({
                                companyId: selectedCompany.id,
                                data: { file },
                                params: { inviteType: 'employer' },
                              });
                              await refreshCompanyViews(selectedCompany.id);
                            },
                          },
                        ]
                      : []),
                    ...(inviteDialogMode !== 'employer'
                      ? [
                          {
                            id: 'employee',
                            title: 'Employees',
                            description:
                              'Crea un perfil customer pendiente con empresa y ledger reservados.',
                            emailPlaceholder: 'empleado@empresa.com',
                            submitLabel: 'Enviar invitación',
                            submitPending: createInvite.isPending,
                            uploadPending: bulkCreateInvites.isPending,
                            submitSuccessMessage:
                              'Invitación de employee enviada',
                            uploadSuccessMessage: 'CSV de employees procesado',
                            submitErrorMessage:
                              'No se pudo enviar la invitación de employee',
                            uploadErrorMessage:
                              'No se pudo procesar el CSV de employees',
                            onSubmit: async (payload) => {
                              await createInvite.mutateAsync({
                                companyId: selectedCompany.id,
                                data: {
                                  ...payload,
                                  inviteType: 'employee',
                                },
                              });
                              await refreshCompanyViews(selectedCompany.id);
                            },
                            onUpload: async (file) => {
                              await bulkCreateInvites.mutateAsync({
                                companyId: selectedCompany.id,
                                data: { file },
                                params: { inviteType: 'employee' },
                              });
                              await refreshCompanyViews(selectedCompany.id);
                            },
                          },
                        ]
                      : []),
                  ]}
                />
              </>
            ) : (
              <div className="px-8 py-12 text-center text-white/55">
                No se pudo cargar el detalle de la empresa.
              </div>
            )}
          </CardContent>
        </SurfaceCard>
      </div>
    </div>
  );
}
