import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from '@/prisma/prisma.module';
import { SupabaseModule } from '@/supabase/supabase.module';
import { AuthModule } from '@/auth/auth.module';
import { CategoryModule } from '@/category/category.module';
import { ActivityModule } from '@/activity/activity.module';
import { ProfileModule } from '@/profile/profile.module';
import { OrganizationModule } from '@/organization/organization.module';
import { UploadsModule } from '@/uploads/uploads.module';
import { SellableModule } from '@/sellable/sellable.module';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from '@/logger/logger.module';

@Module({
  imports: [
    LoggerModule,
    PrismaModule,
    ProfileModule.forRoot(),
    OrganizationModule,
    UploadsModule,
    SupabaseModule,
    AuthModule,
    CategoryModule,
    ActivityModule,
    SellableModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
