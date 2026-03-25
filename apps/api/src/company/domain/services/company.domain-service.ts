import { BadRequestException, Injectable } from '@nestjs/common';
import { Company, UserProfile, UserProfileType } from '@prisma/client';

@Injectable()
export class CompanyDomainService {
  validateCompanyCreation(existingCompany: Company | null, name: string) {
    if (!name.trim()) {
      throw new BadRequestException('El nombre de la empresa es obligatorio');
    }

    if (existingCompany) {
      throw new BadRequestException('La empresa ya existe');
    }
  }

  validateCompanyUpdate(company: Company | null) {
    if (!company) {
      throw new BadRequestException('No encontramos la empresa');
    }
  }

  validateEmployerAssignment(params: {
    company: Company | null;
    profile: UserProfile | null;
    existingEmployerProfile: UserProfile | null;
  }) {
    if (!params.company) {
      throw new BadRequestException('No encontramos la empresa');
    }

    if (!params.profile) {
      throw new BadRequestException('No encontramos el perfil');
    }

    if (params.profile.type !== UserProfileType.customer) {
      throw new BadRequestException('El perfil tiene que ser de empleador');
    }

    if (
      params.profile.companyId &&
      params.profile.companyId !== params.company.id
    ) {
      throw new BadRequestException(
        'El empleador ya está asignado a otra empresa',
      );
    }

    if (params.existingEmployerProfile) {
      throw new BadRequestException(
        'El empleador ya está asignado a esta empresa',
      );
    }

    if (
      params.profile.companyId === params.company.id &&
      params.profile.unassignedAt === null
    ) {
      throw new BadRequestException(
        'El empleador ya está asignado a esta empresa',
      );
    }
  }

  validateEmployeeAssignment(params: {
    company: Company | null;
    profile: UserProfile | null;
    existingEmployeeProfile: UserProfile | null;
  }) {
    if (!params.company) {
      throw new BadRequestException('No encontramos la empresa');
    }

    if (!params.profile) {
      throw new BadRequestException('No encontramos el perfil');
    }

    if (params.profile.type !== UserProfileType.customer) {
      throw new BadRequestException('El perfil tiene que ser de cliente');
    }

    if (
      params.profile.companyId &&
      params.profile.companyId !== params.company.id
    ) {
      throw new BadRequestException(
        'La persona ya está asignada a otra empresa',
      );
    }

    if (params.existingEmployeeProfile) {
      throw new BadRequestException(
        'La persona ya está asignada a esta empresa',
      );
    }

    if (
      params.profile.companyId === params.company.id &&
      params.profile.unassignedAt === null
    ) {
      throw new BadRequestException(
        'La persona ya está asignada a esta empresa',
      );
    }
  }

  validateEmployeeUnassignment(profile: UserProfile | null) {
    if (!profile) {
      throw new BadRequestException('No encontramos el perfil');
    }

    if (profile.type !== UserProfileType.customer) {
      throw new BadRequestException('El perfil tiene que ser de cliente');
    }

    if (!profile.companyId) {
      throw new BadRequestException(
        'La persona no está asignada a ninguna empresa',
      );
    }

    if (profile.unassignedAt) {
      throw new BadRequestException('La persona ya está desasignada');
    }
  }

  validateEmployerUnassignment(profile: UserProfile | null) {
    if (!profile) {
      throw new BadRequestException('No encontramos el perfil');
    }

    if (profile.type !== UserProfileType.employer) {
      throw new BadRequestException('El perfil tiene que ser de empleador');
    }

    if (!profile.companyId) {
      throw new BadRequestException(
        'El empleador no está asignado a ninguna empresa',
      );
    }

    if (profile.unassignedAt) {
      throw new BadRequestException('El empleador ya está desasignado');
    }
  }
}
