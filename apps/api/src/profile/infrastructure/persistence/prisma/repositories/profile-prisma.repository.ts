import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import { UserProfile, Prisma } from '@prisma/client';

@Injectable()
export class ProfilePrismaRepository implements ProfileRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.UserProfileCreateInput): Promise<UserProfile> {
    const users = await this.prisma.authUser.findMany();
    console.log('🚀 ~ ProfilePrismaRepository ~ create ~ users:', users);

    return this.prisma.userProfile.create({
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
    return this.prisma.userProfile.findUnique({
      where: { userId },
      include: {
        user: true,
      },
    });
  }
}
