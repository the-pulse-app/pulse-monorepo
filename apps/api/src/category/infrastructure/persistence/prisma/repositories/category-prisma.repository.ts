import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../../prisma/prisma.service';
import { CategoryRepositoryInterface } from '../../../../domain/interfaces/category.repository-interface';
import { Prisma, Category } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CategoryPrismaRepository implements CategoryRepositoryInterface {
  constructor(private readonly prisma: PrismaService) {}

  async save(data: Prisma.CategoryCreateInput): Promise<Category> {
    return this.prisma.category.create({
      data: {
        id: uuidv4(),
        ...data,
      },
    });
  }

  async findById(id: string): Promise<Category | null> {
    return this.prisma.category.findUnique({
      where: { id },
    });
  }

  async findByName(name: string): Promise<Category | null> {
    return this.prisma.category.findFirst({
      where: { name },
    });
  }

  async findAll(): Promise<Category[]> {
    return this.prisma.category.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(
    id: string,
    data: Prisma.CategoryUpdateInput,
  ): Promise<Category> {
    return this.prisma.category.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.category.delete({
      where: { id },
    });
  }
}
