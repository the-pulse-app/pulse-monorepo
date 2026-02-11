import { AmbassadorActivityCode, Activity, UserProfile, Prisma } from '@prisma/client';

export type AmbassadorCodeWithRelations = AmbassadorActivityCode & {
  activity: Activity;
  ambassador: UserProfile;
  createdBy: UserProfile;
};

export interface AmbassadorCodeFilters {
  activityId?: string;
  organizerId?: string;
  ambassadorId?: string;
  isActive?: boolean;
  code?: string;
}

export abstract class AmbassadorCodeRepositoryInterface {
  abstract create(
    data: Prisma.AmbassadorActivityCodeCreateInput,
  ): Promise<AmbassadorActivityCode>;
  abstract findById(id: string): Promise<AmbassadorCodeWithRelations | null>;
  abstract findByCode(
    code: string,
  ): Promise<AmbassadorCodeWithRelations | null>;
  abstract findWithFilters(
    filters: AmbassadorCodeFilters,
  ): Promise<AmbassadorCodeWithRelations[]>;
  abstract create(
    data: Prisma.AmbassadorActivityCodeCreateInput,
  ): Promise<AmbassadorCodeWithRelations>;
  abstract update(
    id: string,
    data: Prisma.AmbassadorActivityCodeUpdateInput,
  ): Promise<AmbassadorActivityCode>;
}
