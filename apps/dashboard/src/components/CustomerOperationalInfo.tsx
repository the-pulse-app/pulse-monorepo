import { Badge } from '@/components/ui/badge';
import {
  EMPTY_CUSTOMER_VALUE,
  formatCompletion,
  formatCustomerDate,
  formatCustomerGender,
  getCertificateStatusLine,
  getCustomerAgeLine,
  getCustomerDocumentLine,
  getCustomerDocumentValue,
  getEmergencyContactLine,
  type CustomerOperationalUser,
} from '@/lib/customer-operational';

export function CustomerOperationalChips({
  user,
}: {
  user?: CustomerOperationalUser | null;
}) {
  const chips = [
    user?.phone ? `Cel. ${user.phone}` : null,
    getCustomerAgeLine(user) !== 'Sin edad' ? getCustomerAgeLine(user) : null,
    getCustomerDocumentValue(user) ? getCustomerDocumentLine(user) : null,
    getCertificateStatusLine(user),
    user?.emergencyContactPhone ? 'Emergencia cargada' : null,
  ].filter((chip): chip is string => Boolean(chip));

  if (!chips.length) {
    return (
      <p className="text-xs text-muted-foreground">
        Sin teléfono, edad, apto ni emergencia
      </p>
    );
  }

  return (
    <div className="mt-1 flex flex-wrap gap-1.5">
      {chips.map((chip) => (
        <Badge key={chip} variant="secondary" className="text-[11px]">
          {chip}
        </Badge>
      ))}
    </div>
  );
}

function DetailField({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="space-y-0.5">
      <p className="text-xs font-medium uppercase text-muted-foreground">
        {label}
      </p>
      <p className="break-words text-sm">{value || EMPTY_CUSTOMER_VALUE}</p>
    </div>
  );
}

function getMedicalCertificateLine(user?: CustomerOperationalUser | null) {
  const status = getCertificateStatusLine(user);
  const uploadedAt = formatCustomerDate(user?.medicalCertificateUploadedAt);

  if (uploadedAt !== EMPTY_CUSTOMER_VALUE) {
    return `${status} · subido ${uploadedAt}`;
  }

  return status;
}

export function CustomerOperationalDetails({
  user,
}: {
  user?: CustomerOperationalUser | null;
}) {
  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
    user?.name ||
    EMPTY_CUSTOMER_VALUE;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <DetailField label="Nombre completo" value={fullName} />
      <DetailField label="Email" value={user?.email} />
      <DetailField label="Celular" value={user?.phone} />
      <DetailField label="Documento" value={getCustomerDocumentLine(user)} />
      <DetailField label="Edad" value={getCustomerAgeLine(user)} />
      <DetailField
        label="Fecha de nacimiento"
        value={formatCustomerDate(user?.birthDate)}
      />
      <DetailField label="Género" value={formatCustomerGender(user?.gender)} />
      <DetailField
        label="Contacto de emergencia"
        value={getEmergencyContactLine(user)}
      />
      <DetailField
        label="Estado emergencia"
        value={formatCompletion(user?.emergencyContactStatus)}
      />
      <DetailField
        label="Apto médico"
        value={getMedicalCertificateLine(user)}
      />
    </div>
  );
}
