import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { UserRepositoryInterface } from '@/user/domain/interfaces/user.repository-interface';
import { User } from '@/user/domain/entities/user.entity';
import { UserPrismaMapper } from '@/user/infrastructure/persistence/prisma/mappers/user-prisma.mapper';
import { UserType } from '@prisma/client';

@Injectable()
export class UserPrismaRepository implements UserRepositoryInterface {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mapper: UserPrismaMapper,
  ) {}

  async save(user: User): Promise<User> {
    const userData = this.mapper.toPersistence(user);
    const savedUser = await this.prisma.user.create({
      data: userData,
      include: {
        profile: true,
      },
    });
    return this.mapper.toDomain(savedUser);
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        profile: true,
      },
    });
    return user ? this.mapper.toDomain(user) : null;
  }

  async findByAuthId(authId: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: authId }, // authId is the primary key
      include: {
        profile: true,
      },
    });
    return user ? this.mapper.toDomain(user) : null;
  }

  async findAll(): Promise<User[]> {
    const users = await this.prisma.user.findMany({
      include: {
        profile: true,
      },
    });
    return users.map((user) => this.mapper.toDomain(user));
  }

  async findByUserType(userType: UserType): Promise<User[]> {
    const users = await this.prisma.user.findMany({
      where: { userType },
      include: {
        profile: true,
      },
    });
    return users.map((user) => this.mapper.toDomain(user));
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({
      where: { id },
    });
  }

  async update(user: User): Promise<User> {
    const userData = this.mapper.toPersistence(user);
    const updatedUser = await this.prisma.user.update({
      where: { id: user.getId().getValue() },
      data: userData,
      include: {
        profile: true,
      },
    });
    return this.mapper.toDomain(updatedUser);
  }
}
