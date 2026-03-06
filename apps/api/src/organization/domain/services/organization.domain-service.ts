import { Injectable } from '@nestjs/common';
import { Organization } from '@prisma/client';

@Injectable()
export class OrganizationDomainService {
  validateOrganizationCreation(
    existingOrganization: Organization | null,
    existingOwnerOrganization: Organization | null,
    ownerId: string,
  ): { canCreate: boolean; reason?: string } {
    if (existingOrganization) {
      return {
        canCreate: false,
        reason: 'An organization with this name already exists',
      };
    }

    if (existingOwnerOrganization) {
      return {
        canCreate: false,
        reason: 'User already owns an organization',
      };
    }

    if (!ownerId) {
      return {
        canCreate: false,
        reason: 'Owner ID is required to create an organization',
      };
    }

    return { canCreate: true };
  }

  validateOrganizationUpdate(
    organization: Organization | null,
    _updateData: unknown,
  ): { canUpdate: boolean; reason?: string } {
    if (!organization) {
      return {
        canUpdate: false,
        reason: 'Organization not found',
      };
    }

    return { canUpdate: true };
  }

  validateSocialLinks(socialLinks: unknown): {
    isValid: boolean;
    reason?: string;
  } {
    if (!socialLinks) {
      return { isValid: true };
    }

    // Validate social links structure
    const allowedPlatforms = [
      'instagram',
      'facebook',
      'twitter',
      'linkedin',
      'website',
    ];

    if (typeof socialLinks !== 'object') {
      return {
        isValid: false,
        reason: 'Social links must be an object',
      };
    }

    for (const [platform, url] of Object.entries(socialLinks)) {
      if (!allowedPlatforms.includes(platform.toLowerCase())) {
        return {
          isValid: false,
          reason: `Unsupported social platform: ${platform}`,
        };
      }

      if (typeof url !== 'string' || !this.isValidUrl(url)) {
        return {
          isValid: false,
          reason: `Invalid URL for ${platform}`,
        };
      }
    }

    return { isValid: true };
  }

  normalizeMarkdown(value?: string | null): string | null {
    if (!value?.trim()) {
      return null;
    }

    return value.trim();
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }
}
