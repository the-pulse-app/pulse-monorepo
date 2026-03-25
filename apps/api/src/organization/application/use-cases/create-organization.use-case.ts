import {
  Injectable,
  HttpException,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { UserProfileStatus } from '@prisma/client';
import { OrganizationDomainService } from '../../domain/services/organization.domain-service';
import { OrganizationRepositoryInterface } from '../../domain/interfaces/organization.repository-interface';
import { CreateOrganizationDto } from '../../presentation/dtos/create-organization.dto';
import { CreateOrganizationResponse } from '../types/organization.types';

@Injectable()
export class CreateOrganizationUseCase {
  constructor(
    private readonly organizationDomainService: OrganizationDomainService,
    private readonly organizationRepository: OrganizationRepositoryInterface,
  ) {}

  async execute(
    ownerId: string,
    createOrganizationDto: CreateOrganizationDto,
  ): Promise<CreateOrganizationResponse> {
    const {
      name,
      avatar,
      phone,
      contactEmail,
      website,
      address,
      description,
      bankTransferEnabled,
      bankTransferInstructionsMarkdown,
      socialLinks,
    } = createOrganizationDto;

    // Check if organization with same name exists
    const existingOrganization =
      await this.organizationRepository.findByName(name);

    // Check if owner already has an organization
    const existingOwnerOrganization =
      await this.organizationRepository.findByOwnerId(ownerId);

    // Validate organization creation using domain service
    const { canCreate, reason } =
      this.organizationDomainService.validateOrganizationCreation(
        existingOrganization,
        existingOwnerOrganization,
        ownerId,
      );

    if (!canCreate) {
      throw new BadRequestException(
        reason || 'No se pudo crear la organización',
      );
    }

    // Validate social links if provided
    if (socialLinks) {
      const { isValid, reason: socialReason } =
        this.organizationDomainService.validateSocialLinks(socialLinks);
      if (!isValid) {
        throw new HttpException(
          socialReason || 'Los links sociales no son válidos',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    // Save organization
    const savedOrganization = await this.organizationRepository.save({
      name,
      status: UserProfileStatus.active,
      avatar,
      phone,
      contactEmail,
      website,
      address,
      description,
      bankTransferEnabled,
      bankTransferInstructionsMarkdown:
        this.organizationDomainService.normalizeMarkdown(
          bankTransferInstructionsMarkdown,
        ),
      socialLinks: socialLinks || {},
      owner: { connect: { id: ownerId } },
    });

    return {
      message: 'Organización creada con éxito',
      organization: savedOrganization,
    };
  }
}
