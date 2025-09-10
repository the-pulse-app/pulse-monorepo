import { Prisma, Organization } from '@prisma/client';

export abstract class OrganizationRepositoryInterface {
  abstract save(data: Prisma.OrganizationCreateInput): Promise<Organization>;
  abstract findById(id: string): Promise<Organization | null>;
  abstract findByOwnerId(ownerId: string): Promise<Organization | null>;
  abstract findByName(name: string): Promise<Organization | null>;
  abstract findAll(): Promise<Organization[]>;
  abstract update(
    id: string,
    data: Prisma.OrganizationUpdateInput,
  ): Promise<Organization>;
  abstract delete(id: string): Promise<void>;
}
