import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../../prisma/prisma.service';
import {
  OrganizationRepositoryInterface,
  OrganizationWithCategory,
} from '../../../../domain/interfaces/organization.repository-interface';
import { Prisma, Organization } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class OrganizationPrismaRepository
  implements OrganizationRepositoryInterface
{
  constructor(private readonly prisma: PrismaService) {}

  async save(data: Prisma.OrganizationCreateInput): Promise<Organization> {
    return this.prisma.organization.create({
      data: {
        id: uuidv4(),
        ...data,
      },
    });
  }

  async findById(id: string): Promise<Organization | null> {
    return this.prisma.organization.findUnique({
      where: { id },
    });
  }

  async findByIdWithCategory(
    id: string,
  ): Promise<OrganizationWithCategory | null> {
    return this.prisma.organization.findUnique({
      where: { id },
      include: { favoriteCategory: true },
    });
  }

  async findByOwnerId(ownerId: string): Promise<Organization | null> {
    return this.prisma.organization.findUnique({
      where: { ownerId },
    });
  }

  async findByName(name: string): Promise<Organization | null> {
    return this.prisma.organization.findFirst({
      where: { name },
    });
  }

  async findAll(): Promise<Organization[]> {
    return this.prisma.organization.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(
    id: string,
    data: Prisma.OrganizationUpdateInput,
  ): Promise<Organization> {
    return this.prisma.organization.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.organization.delete({
      where: { id },
    });
  }
}
