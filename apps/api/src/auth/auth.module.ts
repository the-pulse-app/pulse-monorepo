import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { SupabaseModule } from 'src/supabase/supabase.module';
import { UserModule } from '../user/user.module';
import { SupabaseAuthGuard } from './guards/supabase-auth.guard';
import { RolesGuard } from './guards/roles.guard';

@Module({
  providers: [AuthService, SupabaseAuthGuard, RolesGuard],
  controllers: [AuthController],
  imports: [SupabaseModule, UserModule],
  exports: [SupabaseAuthGuard, RolesGuard],
})
export class AuthModule { }
