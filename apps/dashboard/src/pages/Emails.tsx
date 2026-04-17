import { useEffect, useMemo, useState } from 'react';
import {
  useDashboardAdminControllerGetEmailTemplatePreview,
  useDashboardAdminControllerListEmailTemplates,
  useProfileAdminControllerGetMyProfile,
} from '@pulse/api-client/react';

import { PageHeader } from '@/components/PageHeader';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';

export function Emails() {
  const { data: profileData, isPending: profilePending } =
    useProfileAdminControllerGetMyProfile();
  const {
    data: templatesData,
    isPending: templatesPending,
    error: templatesError,
    refetch: refetchTemplates,
  } = useDashboardAdminControllerListEmailTemplates({
    query: {
      enabled: profileData?.type === 'admin',
      staleTime: 1000 * 60 * 5,
    },
  });

  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [selectedScenarioId, setSelectedScenarioId] = useState('');

  const templates = templatesData?.templates ?? [];
  const selectedTemplate = useMemo(
    () => templates.find((template) => template.id === selectedTemplateId),
    [selectedTemplateId, templates],
  );

  useEffect(() => {
    if (!templates.length || selectedTemplateId) {
      return;
    }

    setSelectedTemplateId(templates[0].id);
  }, [selectedTemplateId, templates]);

  useEffect(() => {
    if (!selectedTemplate) {
      return;
    }

    const hasSelectedScenario = selectedTemplate.scenarios.some(
      (scenario) => scenario.id === selectedScenarioId,
    );

    if (hasSelectedScenario) {
      return;
    }

    setSelectedScenarioId(selectedTemplate.defaultScenarioId);
  }, [selectedScenarioId, selectedTemplate]);

  const selectedScenario = selectedTemplate?.scenarios.find(
    (scenario) => scenario.id === selectedScenarioId,
  );

  const {
    data: previewData,
    isPending: previewPending,
    error: previewError,
    refetch: refetchPreview,
  } = useDashboardAdminControllerGetEmailTemplatePreview(
    selectedTemplateId,
    selectedScenarioId ? { scenarioId: selectedScenarioId } : undefined,
    {
      query: {
        enabled:
          profileData?.type === 'admin' &&
          Boolean(selectedTemplateId) &&
          Boolean(selectedScenarioId),
      },
    },
  );

  if (profilePending) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Emails"
          description="Validando permisos para previews de emails..."
        />
      </div>
    );
  }

  if (profileData?.type !== 'admin') {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Emails"
          description="Tu usuario no tiene acceso a esta sección."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      <PageHeader
        title="Emails"
        description="Previsualizá las plantillas con datos de ejemplo y revisá cada escenario sin enviar nada."
      />

      {templatesError ? (
        <Card>
          <CardContent className="flex flex-col gap-4 pt-6">
            <p className="text-sm text-muted-foreground">
              No pudimos cargar las plantillas de email.
            </p>
            <Button onClick={() => refetchTemplates()}>Reintentar</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
          <Card className="border-white/10 bg-[#0f0f0f] text-white">
            <CardHeader>
              <CardTitle>Plantillas</CardTitle>
              <CardDescription className="text-white/60">
                Elegí qué email querés revisar.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {templatesPending
                ? Array.from({ length: 6 }).map((_, index) => (
                    <Skeleton key={index} className="h-24 w-full" />
                  ))
                : templates.map((template) => {
                    const isActive = template.id === selectedTemplateId;

                    return (
                      <button
                        key={template.id}
                        type="button"
                        onClick={() => setSelectedTemplateId(template.id)}
                        className={`w-full rounded-2xl border px-4 py-4 text-left transition ${
                          isActive
                            ? 'border-[#cddc2a] bg-[#181f0f]'
                            : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05]'
                        }`}
                      >
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8fdaff]">
                          {template.id}
                        </p>
                        <p className="mt-2 text-base font-semibold">
                          {template.title}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-white/60">
                          {template.description}
                        </p>
                      </button>
                    );
                  })}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="border-white/10 bg-[#0f0f0f] text-white">
              <CardHeader className="gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <CardTitle>
                    {selectedTemplate?.title ?? 'Seleccioná una plantilla'}
                  </CardTitle>
                  <CardDescription className="mt-2 text-white/60">
                    {selectedScenario?.description ??
                      selectedTemplate?.description ??
                      'Elegí una plantilla para ver la preview.'}
                  </CardDescription>
                </div>
                {selectedTemplate ? (
                  <div className="w-full sm:w-72">
                    <Select
                      value={selectedScenarioId}
                      onValueChange={setSelectedScenarioId}
                    >
                      <SelectTrigger className="border-white/10 bg-white/5 text-white">
                        <SelectValue placeholder="Elegí un escenario" />
                      </SelectTrigger>
                      <SelectContent>
                        {selectedTemplate.scenarios.map((scenario) => (
                          <SelectItem key={scenario.id} value={scenario.id}>
                            {scenario.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : null}
              </CardHeader>
            </Card>

            <Card className="overflow-hidden border-white/10 bg-[#0f0f0f] text-white">
              <CardContent className="p-4">
                {previewError ? (
                  <div className="flex min-h-[720px] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-white/10 bg-black/20 px-6 text-center">
                    <p className="max-w-md text-sm text-white/60">
                      No pudimos renderizar la preview del email seleccionado.
                    </p>
                    <Button onClick={() => refetchPreview()}>Reintentar</Button>
                  </div>
                ) : previewPending || !previewData ? (
                  <div className="space-y-4">
                    <Skeleton className="h-10 w-64" />
                    <Skeleton className="h-[760px] w-full" />
                  </div>
                ) : (
                  <iframe
                    title={`${previewData.title} - ${previewData.scenarioLabel}`}
                    srcDoc={previewData.html}
                    className="min-h-[760px] w-full rounded-2xl border border-white/10 bg-white"
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
