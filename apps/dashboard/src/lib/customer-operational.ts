export type CustomerOperationalUser = {
  name?: string | null;
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  documentType?: string | null;
  documentNumber?: string | null;
  dni?: string | null;
  birthDate?: string | Date | null;
  gender?: string | null;
  emergencyContactName?: string | null;
  emergencyContactRelationship?: string | null;
  emergencyContactPhone?: string | null;
  emergencyContactStatus?: string | null;
  medicalCertificateStatus?: string | null;
  medicalCertificateUploadedAt?: string | Date | null;
};

export const EMPTY_CUSTOMER_VALUE = 'Sin cargar';

export function formatCustomerDate(value?: string | Date | null) {
  if (!value) return EMPTY_CUSTOMER_VALUE;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return EMPTY_CUSTOMER_VALUE;

  return date.toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getCustomerAge(value?: string | Date | null) {
  if (!value) return null;

  const birthDate = new Date(value);
  if (Number.isNaN(birthDate.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  const hasHadBirthday =
    monthDiff > 0 ||
    (monthDiff === 0 && today.getDate() >= birthDate.getDate());

  if (!hasHadBirthday) age -= 1;

  return age >= 0 ? age : null;
}

export function getCustomerAgeLine(user?: CustomerOperationalUser | null) {
  const age = getCustomerAge(user?.birthDate);
  return age == null ? 'Sin edad' : `${age} años`;
}

export function getCustomerDocumentValue(
  user?: CustomerOperationalUser | null,
) {
  return user?.documentNumber || user?.dni || null;
}

function formatDocumentType(value?: string | null) {
  if (!value) return 'Documento';
  if (value === 'dni') return 'DNI';
  if (value === 'passport') return 'Pasaporte';
  if (value === 'other') return 'Otro doc.';
  return value;
}

export function getCustomerDocumentLine(user?: CustomerOperationalUser | null) {
  const documentValue = getCustomerDocumentValue(user);
  if (!documentValue) return 'Sin documento';
  return `${formatDocumentType(user?.documentType)} ${documentValue}`;
}

export function getCustomerContactLine(user?: CustomerOperationalUser | null) {
  const parts = [user?.email, user?.phone].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : 'Sin email ni teléfono';
}

export function getEmergencyContactLine(user?: CustomerOperationalUser | null) {
  const parts = [
    user?.emergencyContactName,
    user?.emergencyContactRelationship,
    user?.emergencyContactPhone,
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(' · ') : 'Sin contacto de emergencia';
}

export function getCertificateStatusLine(
  user?: CustomerOperationalUser | null,
) {
  if (user?.medicalCertificateStatus === 'completed') return 'Apto cargado';
  if (user?.medicalCertificateStatus === 'pending') return 'Apto pendiente';
  return 'Sin apto médico';
}

export function formatCustomerGender(value?: string | null) {
  if (!value) return EMPTY_CUSTOMER_VALUE;
  if (value === 'male') return 'Masculino';
  if (value === 'female') return 'Femenino';
  if (value === 'other') return 'Otro';
  return value;
}

export function formatCompletion(value?: string | null) {
  if (value === 'completed') return 'Completo';
  if (value === 'pending') return 'Pendiente';
  return EMPTY_CUSTOMER_VALUE;
}
