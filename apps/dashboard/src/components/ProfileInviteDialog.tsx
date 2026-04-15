import { useState } from 'react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type InvitePayload = {
  email: string;
  name?: string;
};

type InviteSection = {
  id: string;
  title: string;
  description: string;
  emailPlaceholder: string;
  namePlaceholder?: string;
  submitLabel: string;
  uploadLabel?: string;
  submitPending: boolean;
  uploadPending: boolean;
  submitSuccessMessage: string;
  uploadSuccessMessage: string;
  submitErrorMessage: string;
  uploadErrorMessage: string;
  onSubmit: (payload: InvitePayload) => Promise<void>;
  onUpload: (file: File | Blob) => Promise<void>;
};

type ProfileInviteDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  sections: InviteSection[];
};

type SectionState = {
  email: string;
  name: string;
  file: File | null;
};

function emptySectionState(): SectionState {
  return {
    email: '',
    name: '',
    file: null,
  };
}

const CSV_SAMPLE_HEADERS = ['email', 'name', 'firstName', 'lastName'];

function buildCsvSample(section: InviteSection): string {
  const exampleEmail = section.emailPlaceholder || 'persona@empresa.com';
  return [
    CSV_SAMPLE_HEADERS.join(','),
    `${exampleEmail},"Nombre visible","Nombre","Apellido"`,
  ].join('\n');
}

function downloadCsvSample(section: InviteSection): void {
  const blob = new Blob([buildCsvSample(section)], {
    type: 'text/csv;charset=utf-8',
  });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${section.id}-invites-sample.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

export function ProfileInviteDialog({
  open,
  onOpenChange,
  title,
  description,
  sections,
}: ProfileInviteDialogProps) {
  const [states, setStates] = useState<Record<string, SectionState>>({});

  function getSectionState(sectionId: string): SectionState {
    return states[sectionId] ?? emptySectionState();
  }

  function updateSectionState(
    sectionId: string,
    next: Partial<SectionState>,
  ): void {
    setStates((current) => ({
      ...current,
      [sectionId]: {
        ...getSectionState(sectionId),
        ...next,
      },
    }));
  }

  function resetSectionState(sectionId: string): void {
    setStates((current) => ({
      ...current,
      [sectionId]: emptySectionState(),
    }));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl rounded-[1.8rem] border-white/10 bg-[#0f0f0f] text-white">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="text-white/45">
            {description}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 xl:grid-cols-2">
          {sections.map((section) => {
            const sectionState = getSectionState(section.id);

            return (
              <div
                key={section.id}
                className="grid gap-4 rounded-[1.2rem] border border-white/10 bg-white/[0.03] p-4"
              >
                <div>
                  <h3 className="text-base font-semibold text-white">
                    {section.title}
                  </h3>
                  <p className="mt-1 text-sm text-white/45">
                    {section.description}
                  </p>
                </div>

                <div className="grid gap-3">
                  <div className="space-y-2">
                    <Label htmlFor={`${section.id}-email`}>Email</Label>
                    <Input
                      id={`${section.id}-email`}
                      type="email"
                      value={sectionState.email}
                      onChange={(event) =>
                        updateSectionState(section.id, {
                          email: event.target.value,
                        })
                      }
                      className="border-white/10 bg-white/5 text-white"
                      placeholder={section.emailPlaceholder}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`${section.id}-name`}>Nombre</Label>
                    <Input
                      id={`${section.id}-name`}
                      value={sectionState.name}
                      onChange={(event) =>
                        updateSectionState(section.id, {
                          name: event.target.value,
                        })
                      }
                      className="border-white/10 bg-white/5 text-white"
                      placeholder={section.namePlaceholder ?? 'Nombre opcional'}
                    />
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Button
                      className="bg-primary text-black hover:bg-primary/90"
                      disabled={
                        section.submitPending || !sectionState.email.trim()
                      }
                      onClick={async () => {
                        try {
                          await section.onSubmit({
                            email: sectionState.email.trim(),
                            name: sectionState.name.trim() || undefined,
                          });
                          resetSectionState(section.id);
                          toast.success(section.submitSuccessMessage);
                        } catch (error) {
                          toast.error(
                            error instanceof Error
                              ? error.message
                              : section.submitErrorMessage,
                          );
                        }
                      }}
                    >
                      {section.submitLabel}
                    </Button>
                  </div>
                </div>

                <div className="grid gap-3 border-t border-white/10 pt-4 md:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="space-y-2">
                    <Label htmlFor={`${section.id}-csv`}>CSV</Label>
                    <div className="rounded-xl border border-white/10 bg-black/20 p-3 text-xs text-white/55">
                      <p className="font-medium text-white/75">
                        Formato esperado
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-white/60">
                        {CSV_SAMPLE_HEADERS.join(',')}
                      </p>
                      <p className="mt-2">
                        Solo{' '}
                        <span className="font-semibold text-white">email</span>{' '}
                        es obligatorio. Las demás columnas son opcionales.
                      </p>
                    </div>
                    <Input
                      id={`${section.id}-csv`}
                      type="file"
                      accept=".csv,text/csv"
                      onChange={(event) =>
                        updateSectionState(section.id, {
                          file: event.target.files?.[0] ?? null,
                        })
                      }
                      className="border-white/10 bg-white/5 text-white"
                    />
                  </div>

                  <div className="flex items-end">
                    <div className="flex flex-wrap items-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        className="text-white/70 hover:bg-white/5 hover:text-white"
                        onClick={() => downloadCsvSample(section)}
                      >
                        Descargar ejemplo
                      </Button>
                      <Button
                        variant="outline"
                        className="border-white/10 bg-transparent text-white hover:bg-white/5"
                        disabled={section.uploadPending || !sectionState.file}
                        onClick={async () => {
                          if (!sectionState.file) return;
                          try {
                            await section.onUpload(sectionState.file);
                            updateSectionState(section.id, { file: null });
                            toast.success(section.uploadSuccessMessage);
                          } catch (error) {
                            toast.error(
                              error instanceof Error
                                ? error.message
                                : section.uploadErrorMessage,
                            );
                          }
                        }}
                      >
                        {section.uploadLabel ?? 'Subir CSV'}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
