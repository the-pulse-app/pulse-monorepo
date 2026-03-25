import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { OrganizationDomainService } from '../../domain/services/organization.domain-service';
import { OrganizationRepositoryInterface } from '../../domain/interfaces/organization.repository-interface';
import { UpdateOrganizationDto } from '../../presentation/dtos/update-organization.dto';
import { UpdateOrganizationResponse } from '../types/organization.types';

@Injectable()
export class UpdateOrganizationUseCase {
  constructor(
    private readonly organizationDomainService: OrganizationDomainService,
    private readonly organizationRepository: OrganizationRepositoryInterface,
  ) {}

  async execute(
    id: string,
    ownerId: string,
    updateOrganizationDto: UpdateOrganizationDto,
  ): Promise<UpdateOrganizationResponse> {
    const organization = await this.organizationRepository.findById(id);
    if (!organization) {
      throw new HttpException(
        'No encontramos la organización',
        HttpStatus.NOT_FOUND,
      );
    }

    // Verify ownership
    if (organization.ownerId !== ownerId) {
      throw new HttpException(
        'Solo podés actualizar tu propia organización',
        HttpStatus.FORBIDDEN,
      );
    }

    // Validate organization update using domain service
    const { canUpdate, reason } =
      this.organizationDomainService.validateOrganizationUpdate(
        organization,
        updateOrganizationDto,
      );

    if (!canUpdate) {
      throw new HttpException(
        reason || 'No se pudo actualizar la organización',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validate social links if provided
    if (updateOrganizationDto.socialLinks) {
      const { isValid, reason: socialReason } =
        this.organizationDomainService.validateSocialLinks(
          updateOrganizationDto.socialLinks,
        );
      if (!isValid) {
        throw new HttpException(
          socialReason || 'Los links sociales no son válidos',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    // Check if name is being changed and if it conflicts with existing organization
    if (
      updateOrganizationDto.name &&
      updateOrganizationDto.name !== organization.name
    ) {
      const existingOrganization = await this.organizationRepository.findByName(
        updateOrganizationDto.name,
      );
      if (existingOrganization && existingOrganization.id !== id) {
        throw new HttpException(
          'Ya existe una organización con ese nombre',
          HttpStatus.CONFLICT,
        );
      }
    }

    const sanitizedUpdateDto = {
      ...updateOrganizationDto,
      bankTransferInstructionsMarkdown:
        updateOrganizationDto.bankTransferInstructionsMarkdown === undefined
          ? undefined
          : this.organizationDomainService.normalizeMarkdown(
              updateOrganizationDto.bankTransferInstructionsMarkdown,
            ),
    };

    // Update organization
    const updatedOrganization = await this.organizationRepository.update(
      id,
      sanitizedUpdateDto,
    );

    return {
      message: 'Organización actualizada con éxito',
      organization: updatedOrganization,
    };
  }
}
