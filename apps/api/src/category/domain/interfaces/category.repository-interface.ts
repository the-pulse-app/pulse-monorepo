import { Prisma, Category } from '@prisma/client';

export abstract class CategoryRepositoryInterface {
  abstract save(data: Prisma.CategoryCreateInput): Promise<Category>;
  abstract findById(id: string): Promise<Category | null>;
  abstract findByName(name: string): Promise<Category | null>;
  abstract findAll(): Promise<Category[]>;
  abstract update(
    id: string,
    data: Prisma.CategoryUpdateInput,
  ): Promise<Category>;
  abstract delete(id: string): Promise<void>;
}
