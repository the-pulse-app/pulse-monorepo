import { Module, DynamicModule } from '@nestjs/common';
import { PrismaModule } from '@/prisma/prisma.module';
import { AuthModule } from '@/auth/auth.module';
import { CompanyModule } from '@/company/company.module';
import { LedgerModule } from '@/ledger/ledger.module';
import { ProfileController } from './presentation/controllers/profile.api.controller';
import { ProfileAdminController } from './presentation/controllers/profile.admin.controller';
import { CreateProfileUseCase } from './application/use-cases/create-profile.use-case';
import { FindProfileUseCase } from './application/use-cases/find-profile.use-case';
import { UpdateProfileUseCase } from './application/use-cases/update-profile.use-case';
import { GetUserProfilesUseCase } from './application/use-cases/get-user-profiles.use-case';
import { DeleteUserUseCase } from './application/use-cases/delete-user.use-case';
import { ProfileRepositoryInterface } from './domain/interfaces/profile.repository-interface';
import { ProfilePrismaRepository } from './infrastructure/persistence/prisma/repositories/profile-prisma.repository';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { SupabaseService } from '@/supabase/supabase.service';
import { UserController } from './presentation/controllers/user.api.controller';
import { SearchUserByEmailUseCase } from './application/use-cases/search-user-by-email.use-case';
import { ClaimInviteProfileUseCase } from './application/use-cases/claim-invite-profile.use-case';
import { ImpersonationService } from '@/auth/impersonation.service';
import { UploadsModule } from '@/uploads/uploads.module';
import { UploadMedicalCertificateUseCase } from './application/use-cases/upload-medical-certificate.use-case';
import { DeleteProfileUseCase } from './application/use-cases/delete-profile.use-case';
import { FindProfileByIdUseCase } from './application/use-cases/find-profile-by-id.use-case';
import { UserAdminController } from './presentation/controllers/user.admin.controller';
import { ProfileLifecycleEmailService } from './application/services/profile-lifecycle-email.service';

@Module({})
export class ProfileModule {
  static forRoot(): DynamicModule {
    return {
      module: ProfileModule,
      global: true,
      imports: [
        PrismaModule,
        AuthModule,
        UploadsModule,
        CompanyModule,
        LedgerModule,
      ],
      controllers: [
        ProfileController,
        ProfileAdminController,
        UserController,
        UserAdminController,
      ],
      providers: [
        CreateProfileUseCase,
        FindProfileUseCase,
        FindProfileByIdUseCase,
        UpdateProfileUseCase,
        GetUserProfilesUseCase,
        DeleteUserUseCase,
        DeleteProfileUseCase,
        {
          provide: ProfileRepositoryInterface,
          useClass: ProfilePrismaRepository,
        },
        {
          provide: 'ProfileRepositoryInterface',
          useExisting: ProfileRepositoryInterface,
        },
        SupabaseAuthGuard,
        SupabaseService,
        ImpersonationService,
        SearchUserByEmailUseCase,
        ClaimInviteProfileUseCase,
        UploadMedicalCertificateUseCase,
        ProfileLifecycleEmailService,
      ],
      exports: [
        FindProfileUseCase,
        UpdateProfileUseCase,
        GetUserProfilesUseCase,
        ProfileRepositoryInterface,
        CreateProfileUseCase,
        ProfileLifecycleEmailService,
      ],
    };
  }
}
