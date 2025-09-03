import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { SupabaseModule } from 'src/supabase/supabase.module';
import { ConfigModule } from '@nestjs/config';
import { UserService } from './infraestructure/user.service';

@Module({
  providers: [AuthService, UserService],
  controllers: [AuthController],
  imports: [SupabaseModule, ConfigModule.forRoot()],
  exports: [UserService],
})
export class AuthModule {}
