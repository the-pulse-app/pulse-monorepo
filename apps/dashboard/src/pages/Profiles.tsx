import { useEffect, useMemo, useState } from 'react';
import type { MouseEvent } from 'react';
import { useNavigate } from '@tanstack/react-router';
import {
  getUserAdminControllerSearchQueryKey,
  useProfileAdminControllerGetMyProfile,
  useUserAdminControllerSearch,
} from '@pulse/api-client/react';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Route } from '@/routes/profiles.index';

const PAGE_SIZE = 40;

export function Profiles() {
  const navigate = useNavigate();
  const searchState = Route.useSearch();
  const [search, setSearch] = useState(searchState.query ?? '');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {},
  );
  const normalizedSearch = search.trim();
  const page = searchState.page ?? 1;
  const { data: adminProfile, isPending: isCheckingProfile } =
    useProfileAdminControllerGetMyProfile();

  useEffect(() => {
    setSearch(searchState.query ?? '');
  }, [searchState.query]);

  const searchQuery = useUserAdminControllerSearch(
    {
      query: normalizedSearch,
      limit: PAGE_SIZE,
      page,
    },
    {
      query: {
        queryKey: getUserAdminControllerSearchQueryKey({
          query: normalizedSearch,
          limit: PAGE_SIZE,
          page,
        }),
      },
    },
  );

  const rows = useMemo(() => searchQuery.data ?? [], [searchQuery.data]);
  const groupedRows = useMemo(() => {
    const groups = new Map<
      string,
      {
        key: string;
        email: string;
        userId: string;
        displayName: string;
        profiles: typeof rows;
      }
    >();

    rows.forEach((row) => {
      const key = row.email || row.userId || row.profileId;
      const currentGroup = groups.get(key);

      if (currentGroup) {
        currentGroup.profiles.push(row);
        if (
          currentGroup.displayName === 'Sin nombre' &&
          String(row.name ?? '').trim().length > 0
        ) {
          currentGroup.displayName = String(row.name);
        }
        return;
      }

      groups.set(key, {
        key,
        email: row.email,
        userId: row.userId,
        displayName:
          String(row.name ?? '').trim().length > 0
            ? String(row.name)
            : 'Sin nombre',
        profiles: [row],
      });
    });

    return Array.from(groups.values());
  }, [rows]);
  const hasPreviousPage = page > 1;
  const hasNextPage = rows.length === PAGE_SIZE;

  useEffect(() => {
    setExpandedGroups({});
  }, [page, searchState.query]);

  if (isCheckingProfile) {
    return (
      <div className="space-y-4">
        <PageHeader title="Perfiles" description="Validando permisos..." />
      </div>
    );
  }

  if (adminProfile?.type !== 'admin') {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Perfiles"
          description="Solo los admins pueden gestionar perfiles."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Perfiles"
        description="Buscá perfiles por nombre, email, user ID o profile ID y abrí el detalle para editarlos."
        actions={
          <Button onClick={() => navigate({ to: '/profiles/new' })}>
            Crear perfil
          </Button>
        }
      />

      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex gap-3">
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nombre, email, user ID o profile ID"
            />
            <Button
              onClick={() =>
                navigate({
                  to: '/profiles',
                  search: {
                    page: 1,
                    query:
                      normalizedSearch.length > 0
                        ? normalizedSearch
                        : undefined,
                  },
                })
              }
            >
              Buscar
            </Button>
          </div>

          {searchQuery.isPending ? (
            <div className="space-y-3 py-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : searchQuery.error ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No se pudo completar la búsqueda.
            </div>
          ) : rows.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No hay resultados para esa búsqueda.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuario</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>User ID</TableHead>
                  <TableHead className="text-right">Perfiles</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {groupedRows.map((group) => {
                  const isExpanded = expandedGroups[group.key] ?? false;

                  return (
                    <>
                      <TableRow
                        key={group.key}
                        className="cursor-pointer"
                        onClick={() =>
                          setExpandedGroups((current) => ({
                            ...current,
                            [group.key]: !isExpanded,
                          }))
                        }
                      >
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {isExpanded ? '▾' : '▸'}
                            </span>
                            <span>{group.displayName}</span>
                          </div>
                        </TableCell>
                        <TableCell>{group.email || '-'}</TableCell>
                        <TableCell className="font-mono text-xs">
                          {group.userId}
                        </TableCell>
                        <TableCell className="text-right text-sm text-muted-foreground">
                          {group.profiles.length}
                        </TableCell>
                      </TableRow>

                      {isExpanded ? (
                        <TableRow key={`${group.key}-profiles`}>
                          <TableCell
                            colSpan={4}
                            className="bg-muted/10 px-0 py-0"
                          >
                            <div className="px-6 py-2">
                              {group.profiles.map((profile, index) => (
                                <button
                                  key={profile.profileId}
                                  type="button"
                                  className={[
                                    'grid w-full grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 text-left transition hover:bg-muted/40',
                                    index > 0 ? 'border-t' : '',
                                  ].join(' ')}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    navigate({
                                      to: '/profiles/$profileId',
                                      params: { profileId: profile.profileId },
                                    });
                                  }}
                                >
                                  <div>
                                    <p className="font-medium">
                                      {String(profile.name ?? '').trim()
                                        .length > 0
                                        ? String(profile.name)
                                        : 'Sin nombre'}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                      {profile.profileId}
                                    </p>
                                  </div>
                                  <p className="text-sm text-muted-foreground">
                                    {profile.type}
                                  </p>
                                  <span className="text-sm text-muted-foreground">
                                    Abrir
                                  </span>
                                </button>
                              ))}
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : null}
                    </>
                  );
                })}
              </TableBody>
            </Table>
          )}

          <Pagination className="justify-end">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  size="default"
                  aria-disabled={!hasPreviousPage}
                  className={
                    !hasPreviousPage ? 'pointer-events-none opacity-50' : ''
                  }
                  onClick={(event: MouseEvent<HTMLAnchorElement>) => {
                    event.preventDefault();
                    if (!hasPreviousPage) return;

                    navigate({
                      to: '/profiles',
                      search: {
                        page: page - 1,
                        query:
                          normalizedSearch.length > 0
                            ? normalizedSearch
                            : undefined,
                      },
                    });
                  }}
                />
              </PaginationItem>
              <PaginationItem>
                <span className="px-3 text-sm text-white/70">
                  Página {page}
                </span>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  href="#"
                  size="default"
                  aria-disabled={!hasNextPage}
                  className={
                    !hasNextPage ? 'pointer-events-none opacity-50' : ''
                  }
                  onClick={(event: MouseEvent<HTMLAnchorElement>) => {
                    event.preventDefault();
                    if (!hasNextPage) return;

                    navigate({
                      to: '/profiles',
                      search: {
                        page: page + 1,
                        query:
                          normalizedSearch.length > 0
                            ? normalizedSearch
                            : undefined,
                      },
                    });
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </CardContent>
      </Card>
    </div>
  );
}
