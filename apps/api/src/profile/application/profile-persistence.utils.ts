import {
  ProfileCompletionStatus,
  UserProfile,
  UserProfileType,
} from '@prisma/client';
import { BadRequestException } from '@nestjs/common';
import { CreateProfileDto } from '@/profile/presentation/dtos/create-profile.dto';
import { UpdateProfileDto } from '@/profile/presentation/dtos/update-profile.dto';

const ONBOARDING_PROFILE_TYPES = new Set<UserProfileType>([
  UserProfileType.customer,
  UserProfileType.ambassador,
]);

export interface ProfilePersistenceOptions {
  allowManagedMedicalCertificateFields?: boolean;
}

export function buildProfileCreateData(
  data: CreateProfileDto,
  options: ProfilePersistenceOptions = {},
) {
  const normalized = normalizeProfileData(data, undefined, options);
  const type = data.type;

  if (ONBOARDING_PROFILE_TYPES.has(type)) {
    validateRequiredOnboardingFields(normalized);
  }

  return {
    ...normalized,
    emergencyContactStatus: resolveEmergencyContactStatus(
      normalized.emergencyContactStatus,
      normalized,
    ),
    medicalCertificateStatus: resolveMedicalCertificateStatus(
      normalized.medicalCertificateStatus,
      normalized,
    ),
  };
}

export function buildProfileUpdateData(
  existingProfile: UserProfile,
  data: UpdateProfileDto,
  options: ProfilePersistenceOptions = {},
) {
  const normalized = normalizeProfileData(data, existingProfile, options);
  const effectiveProfileType = normalized.type ?? existingProfile.type;

  if (ONBOARDING_PROFILE_TYPES.has(effectiveProfileType)) {
    validateRequiredContactPhone({
      phone:
        normalized.phone !== undefined
          ? normalized.phone
          : existingProfile.phone,
    });
  }

  return {
    ...normalized,
    emergencyContactStatus: resolveEmergencyContactStatus(
      normalized.emergencyContactStatus ??
        existingProfile.emergencyContactStatus,
      {
        emergencyContactName:
          normalized.emergencyContactName ??
          existingProfile.emergencyContactName,
        emergencyContactRelationship:
          normalized.emergencyContactRelationship ??
          existingProfile.emergencyContactRelationship,
        emergencyContactPhone:
          normalized.emergencyContactPhone ??
          existingProfile.emergencyContactPhone,
      },
    ),
    medicalCertificateStatus: resolveMedicalCertificateStatus(
      normalized.medicalCertificateStatus ??
        existingProfile.medicalCertificateStatus,
      {
        medicalCertificatePath:
          normalized.medicalCertificatePath ??
          existingProfile.medicalCertificatePath,
        medicalCertificateUrl:
          normalized.medicalCertificateUrl ??
          existingProfile.medicalCertificateUrl,
      },
    ),
    updatedAt: new Date(),
  };
}

type NormalizedProfileData = {
  type?: UserProfileType;
  name?: string | null;
  avatar?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  documentType?: CreateProfileDto['documentType'];
  documentNumber?: string | null;
  birthDate?: Date | null;
  gender?: CreateProfileDto['gender'];
  phone?: string | null;
  status?: UpdateProfileDto['status'];
  emergencyContactName?: string | null;
  emergencyContactRelationship?: string | null;
  emergencyContactPhone?: string | null;
  emergencyContactStatus?: ProfileCompletionStatus;
  medicalCertificateStatus?: ProfileCompletionStatus;
  medicalCertificatePath?: string | null;
  medicalCertificateUrl?: string | null;
  medicalCertificateUploadedAt?: Date | null;
  medicalCertificateOriginalName?: string | null;
  medicalCertificateMimeType?: string | null;
};

function normalizeProfileData(
  data: Partial<CreateProfileDto | UpdateProfileDto>,
  existingProfile?: UserProfile,
  options: ProfilePersistenceOptions = {},
): NormalizedProfileData {
  const normalizedFirstName = normalizeString(data.firstName);
  const normalizedLastName = normalizeString(data.lastName);
  const fallbackName =
    normalizeString(data.name) ?? existingProfile?.name ?? null;
  const firstName = normalizedFirstName ?? existingProfile?.firstName ?? null;
  const lastName = normalizedLastName ?? existingProfile?.lastName ?? null;
  const derivedName = buildFullName(firstName, lastName) ?? fallbackName;

  return {
    ...(data.type !== undefined && { type: data.type }),
    ...(derivedName !== undefined && { name: derivedName }),
    ...(data.avatar !== undefined && { avatar: normalizeString(data.avatar) }),
    ...(data.firstName !== undefined && { firstName }),
    ...(data.lastName !== undefined && { lastName }),
    ...(data.documentType !== undefined && { documentType: data.documentType }),
    ...(data.documentNumber !== undefined && {
      documentNumber: normalizeString(data.documentNumber),
    }),
    ...(data.birthDate !== undefined && {
      birthDate: data.birthDate ? new Date(data.birthDate) : null,
    }),
    ...(data.gender !== undefined && { gender: data.gender }),
    ...(data.phone !== undefined && { phone: normalizeString(data.phone) }),
    ...('status' in data &&
      data.status !== undefined && { status: data.status }),
    ...(data.emergencyContactName !== undefined && {
      emergencyContactName: normalizeString(data.emergencyContactName),
    }),
    ...(data.emergencyContactRelationship !== undefined && {
      emergencyContactRelationship: normalizeString(
        data.emergencyContactRelationship,
      ),
    }),
    ...(data.emergencyContactPhone !== undefined && {
      emergencyContactPhone: normalizeString(data.emergencyContactPhone),
    }),
    ...(data.emergencyContactStatus !== undefined && {
      emergencyContactStatus: data.emergencyContactStatus,
    }),
    ...(options.allowManagedMedicalCertificateFields && {
      ...(data.medicalCertificateStatus !== undefined && {
        medicalCertificateStatus: data.medicalCertificateStatus,
      }),
      ...(data.medicalCertificatePath !== undefined && {
        medicalCertificatePath: normalizeString(data.medicalCertificatePath),
      }),
      ...(data.medicalCertificateUrl !== undefined && {
        medicalCertificateUrl: normalizeString(data.medicalCertificateUrl),
      }),
      ...(data.medicalCertificateUploadedAt !== undefined && {
        medicalCertificateUploadedAt: data.medicalCertificateUploadedAt
          ? new Date(data.medicalCertificateUploadedAt)
          : null,
      }),
      ...(data.medicalCertificateOriginalName !== undefined && {
        medicalCertificateOriginalName: normalizeString(
          data.medicalCertificateOriginalName,
        ),
      }),
      ...(data.medicalCertificateMimeType !== undefined && {
        medicalCertificateMimeType: normalizeString(
          data.medicalCertificateMimeType,
        ),
      }),
    }),
  };
}

function validateRequiredOnboardingFields(
  data: ReturnType<typeof normalizeProfileData>,
) {
  if (!data.firstName || !data.lastName) {
    throw new BadRequestException('El nombre y el apellido son obligatorios');
  }

  if (
    !data.documentType ||
    !data.documentNumber ||
    !data.birthDate ||
    !data.gender
  ) {
    throw new BadRequestException(
      'El tipo y número de documento, la fecha de nacimiento y el género son obligatorios',
    );
  }

  validateRequiredContactPhone(data);
}

function validateRequiredContactPhone(data: { phone?: string | null }) {
  if (!data.phone) {
    throw new BadRequestException('El celular de contacto es obligatorio');
  }

  if (data.phone.length < 6) {
    throw new BadRequestException('Ingresá un celular de contacto válido');
  }
}

function buildFullName(firstName?: string | null, lastName?: string | null) {
  const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();
  return fullName.length > 0 ? fullName : null;
}

function normalizeString(value?: string | null) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const normalized = value.trim();
  return normalized.length > 0 ? normalized : null;
}

function resolveEmergencyContactStatus(
  explicitStatus: ProfileCompletionStatus | undefined,
  data: {
    emergencyContactName?: string | null;
    emergencyContactRelationship?: string | null;
    emergencyContactPhone?: string | null;
  },
) {
  if (explicitStatus) {
    return explicitStatus;
  }

  if (
    data.emergencyContactName ||
    data.emergencyContactRelationship ||
    data.emergencyContactPhone
  ) {
    return ProfileCompletionStatus.completed;
  }

  return ProfileCompletionStatus.pending;
}

function resolveMedicalCertificateStatus(
  explicitStatus: ProfileCompletionStatus | undefined,
  data: {
    medicalCertificatePath?: string | null;
    medicalCertificateUrl?: string | null;
  },
) {
  if (explicitStatus) {
    return explicitStatus;
  }

  if (data.medicalCertificatePath || data.medicalCertificateUrl) {
    return ProfileCompletionStatus.completed;
  }

  return ProfileCompletionStatus.pending;
}
