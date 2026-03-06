import { Module } from '@nestjs/common';
import { CategoryAdminController } from './presentation/controllers/category.admin.controller';
import { CategoryController } from './presentation/controllers/category.api.controller';
import { CreateCategoryUseCase } from './application/use-cases/create-category.use-case';
import { FindCategoryUseCase } from './application/use-cases/find-category.use-case';
import { UpdateCategoryUseCase } from './application/use-cases/update-category.use-case';
import { DeleteCategoryUseCase } from './application/use-cases/delete-category.use-case';
import { CategoryDomainService } from './domain/services/category.domain-service';
import { CategoryRepositoryInterface } from './domain/interfaces/category.repository-interface';
import { CategoryPrismaRepository } from './infrastructure/persistence/prisma/repositories/category-prisma.repository';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '@/auth/auth.module';
import { SupabaseModule } from '@/supabase/supabase.module';

@Module({
  imports: [PrismaModule, AuthModule, SupabaseModule],
  controllers: [CategoryAdminController, CategoryController],
  providers: [
    // Use Cases
    CreateCategoryUseCase,
    FindCategoryUseCase,
    UpdateCategoryUseCase,
    DeleteCategoryUseCase,
    // Domain Services
    CategoryDomainService,
    // Infrastructure - no more mapper needed!
    {
      provide: CategoryRepositoryInterface,
      useClass: CategoryPrismaRepository,
    },
  ],
  exports: [CategoryDomainService, CategoryRepositoryInterface],
})
export class CategoryModule {}
