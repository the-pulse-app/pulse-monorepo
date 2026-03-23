import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { Organization } from '@prisma/client';
import { OrganizationRepositoryInterface } from '../../domain/interfaces/organization.repository-interface';

@Injectable()
export class FindOrganizationUseCase {
  constructor(
    private readonly organizationRepository: OrganizationRepositoryInterface,
  ) {}

  async execute(id: string): Promise<Organization> {
    const organization = await this.organizationRepository.findById(id);

    if (!organization) {
      throw new HttpException(
        'No encontramos la organización',
        HttpStatus.NOT_FOUND,
      );
    }

    return organization;
  }

  async findByOwnerId(ownerId: string): Promise<Organization | null> {
    return this.organizationRepository.findByOwnerId(ownerId);
  }

  async findAll(): Promise<Organization[]> {
    return this.organizationRepository.findAll();
  }
}
