import { Organization } from '@prisma/client';

export interface CreateOrganizationResponse {
  message: string;
  organization: Organization;
}

export interface UpdateOrganizationResponse {
  message: string;
  organization: Organization;
}

export interface DeleteOrganizationResponse {
  message: string;
}
