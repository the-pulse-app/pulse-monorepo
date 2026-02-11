import { Module } from '@nestjs/common';
import { PrismaModule } from '@/prisma/prisma.module';
import { AuthModule } from '@/auth/auth.module';
import { SupabaseModule } from '@/supabase/supabase.module';
import { ActivityModule } from '@/activity/activity.module';
import { AmbassadorCodeRepositoryInterface } from '@/ambassador-codes/domain/interfaces/ambassador-code.repository-interface';
import { AmbassadorCodePrismaRepository } from '@/ambassador-codes/infrastructure/persistence/prisma/repositories/ambassador-code-prisma.repository';
import { ValidateAmbassadorCodeUseCase } from '@/ambassador-codes/application/use-cases/validate-ambassador-code.use-case';
import { FindAmbassadorCodesAdminUseCase } from '@/ambassador-codes/application/use-cases/find-ambassador-codes-admin.use-case';
import { CreateAmbassadorCodeUseCase } from '@/ambassador-codes/application/use-cases/create-ambassador-code.use-case';
import { UpdateAmbassadorCodeUseCase } from '@/ambassador-codes/application/use-cases/update-ambassador-code.use-case';
import { CreateAmbassadorCodeUseCase } from '@/ambassador-codes/application/use-cases/create-ambassador-code.use-case';
import { AmbassadorCodesAdminController } from '@/ambassador-codes/presentation/controllers/ambassador-code.admin.controller';
import { AmbassadorCodesController } from '@/ambassador-codes/presentation/controllers/ambassador-code.api.controller';
import { CheckoutController } from '@/ambassador-codes/presentation/controllers/checkout.api.controller';

@Module({
  imports: [PrismaModule, AuthModule, SupabaseModule, ActivityModule],
  controllers: [
    AmbassadorCodesAdminController,
    AmbassadorCodesController,
    CheckoutController,
  ],
  providers: [
    ValidateAmbassadorCodeUseCase,
    FindAmbassadorCodesAdminUseCase,
    UpdateAmbassadorCodeUseCase,
    CreateAmbassadorCodeUseCase,
    CreateAmbassadorCodeUseCase,
    {
      provide: AmbassadorCodeRepositoryInterface,
      useClass: AmbassadorCodePrismaRepository,
    },
  ],
  exports: [AmbassadorCodeRepositoryInterface],
})
export class AmbassadorCodesModule {}
