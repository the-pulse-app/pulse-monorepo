import { Module } from '@nestjs/common';
import { CreateUserUseCase } from './application/use-cases/create-user.use-case';
import { FindUserUseCase } from './application/use-cases/find-user.use-case';
import { UpdateUserUseCase } from './application/use-cases/update-user.use-case';
import { UserDomainService } from './domain/services/user.domain-service';
import { UserRepositoryInterface } from './domain/interfaces/user.repository-interface';
import { UserPrismaRepository } from './infrastructure/persistence/prisma/repositories/user-prisma.repository';
import { UserPrismaMapper } from './infrastructure/persistence/prisma/mappers/user-prisma.mapper';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [
    CreateUserUseCase,
    FindUserUseCase,
    UpdateUserUseCase,
    UserDomainService,
    UserPrismaMapper,
    {
      provide: UserRepositoryInterface,
      useClass: UserPrismaRepository,
    },
  ],
  exports: [
    CreateUserUseCase,
    FindUserUseCase,
    UpdateUserUseCase,
    UserDomainService,
    UserRepositoryInterface,
  ],
})
export class UserModule {}
