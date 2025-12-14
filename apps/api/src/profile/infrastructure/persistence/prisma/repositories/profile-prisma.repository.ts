import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import { UserProfile, Prisma } from '@prisma/client';

@Injectable()
export class ProfilePrismaRepository implements ProfileRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.UserProfileCreateInput): Promise<UserProfile> {
    return this.prisma.userProfile.create({
      data,
      include: {
        user: true,
      },
    });
  }

  async update(
    id: string,
    data: Prisma.UserProfileUpdateInput,
  ): Promise<UserProfile> {
    return this.prisma.userProfile.update({
      where: { id },
      data,
      include: {
        user: true,
      },
    });
  }

  async findById(id: string): Promise<UserProfile | null> {
    return this.prisma.userProfile.findUnique({
      where: { id },
      include: {
        user: true,
      },
    });
  }

  async findByUserId(userId: string): Promise<UserProfile | null> {
    return this.prisma.userProfile.findFirst({
      where: { userId },
      include: {
        user: true,
      },
    });
  }

  async findAllByUserId(userId: string): Promise<UserProfile[]> {
    return this.prisma.userProfile.findMany({
      where: { userId },
      include: {
        user: true,
      },
    });
  }

  async find(where: Prisma.UserProfileWhereInput): Promise<UserProfile | null> {
    return this.prisma.userProfile.findFirst({
      where,
      include: {
        user: true,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.userProfile.delete({
      where: { id },
    });
  }
}
