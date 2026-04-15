import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserProfileType } from '@prisma/client';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import { Roles } from '@/auth/decorators/roles.decorator';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import type { RequestUser } from '@/auth/types/request-user.interface';
import { AssignEmployeeToCompanyUseCase } from '@/company/application/use-cases/assign-employee-to-company.use-case';
import { AssignEmployerToCompanyUseCase } from '@/company/application/use-cases/assign-employer-to-company.use-case';
import { BulkCreateCompanyProfileInvitesUseCase } from '@/company/application/use-cases/bulk-create-company-profile-invites.use-case';
import { CreateCompanyProfileInviteUseCase } from '@/company/application/use-cases/create-company-profile-invite.use-case';
import { CreateCompanyUseCase } from '@/company/application/use-cases/create-company.use-case';
import { DeleteCompanyUseCase } from '@/company/application/use-cases/delete-company.use-case';
import { FindAllCompaniesUseCase } from '@/company/application/use-cases/find-all-companies.use-case';
import { FindCompanyEmployeesUseCase } from '@/company/application/use-cases/find-company-employees.use-case';
import { FindCompanyEmployersUseCase } from '@/company/application/use-cases/find-company-employers.use-case';
import { FindCompanyUseCase } from '@/company/application/use-cases/find-company.use-case';
import { ResendCompanyProfileInviteUseCase } from '@/company/application/use-cases/resend-company-profile-invite.use-case';
import { RevokeCompanyProfileInviteUseCase } from '@/company/application/use-cases/revoke-company-profile-invite.use-case';
import { ResolveEmployerCompanyUseCase } from '@/company/application/use-cases/resolve-employer-company.use-case';
import { UnassignEmployeeFromCompanyUseCase } from '@/company/application/use-cases/unassign-employee-from-company.use-case';
import { UnassignEmployerFromCompanyUseCase } from '@/company/application/use-cases/unassign-employer-from-company.use-case';
import { UpdateCompanyUseCase } from '@/company/application/use-cases/update-company.use-case';
import { AssignCompanyEmployeeDto } from '@/company/presentation/dtos/assign-company-employee.dto';
import { BulkCompanyProfileInviteResponseDto } from '@/company/presentation/dtos/bulk-company-profile-invite-response.dto';
import { CompanyProfileInviteTypeQueryDto } from '@/company/presentation/dtos/company-profile-invite-type-query.dto';
import { CreateCompanyDto } from '@/company/presentation/dtos/create-company.dto';
import {
  CreateCompanyProfileInviteDto,
  type CompanyProfileInviteType,
} from '@/company/presentation/dtos/create-company-profile-invite.dto';
import { UpdateCompanyDto } from '@/company/presentation/dtos/update-company.dto';
import { CompanySerializer } from '@/company/presentation/serializers/company.serializer';
import { UserSearchResponseDto } from '@/profile/presentation/dtos/user-search-response.dto';
import { ProfileSerializer } from '@/profile/presentation/serializers/profile.serializer';

@ApiTags('Admin - Companies', 'Employer - Companies')
@ApiBearerAuth()
@Controller('companies-admin')
@UseGuards(SupabaseAuthGuard, RolesGuard)
export class CompanyAdminController {
  constructor(
    private readonly createCompanyUseCase: CreateCompanyUseCase,
    private readonly findCompanyUseCase: FindCompanyUseCase,
    private readonly findAllCompaniesUseCase: FindAllCompaniesUseCase,
    private readonly updateCompanyUseCase: UpdateCompanyUseCase,
    private readonly deleteCompanyUseCase: DeleteCompanyUseCase,
    private readonly findCompanyEmployersUseCase: FindCompanyEmployersUseCase,
    private readonly findCompanyEmployeesUseCase: FindCompanyEmployeesUseCase,
    private readonly createCompanyProfileInviteUseCase: CreateCompanyProfileInviteUseCase,
    private readonly bulkCreateCompanyProfileInvitesUseCase: BulkCreateCompanyProfileInvitesUseCase,
    private readonly assignEmployerToCompanyUseCase: AssignEmployerToCompanyUseCase,
    private readonly assignEmployeeToCompanyUseCase: AssignEmployeeToCompanyUseCase,
    private readonly resendCompanyProfileInviteUseCase: ResendCompanyProfileInviteUseCase,
    private readonly revokeCompanyProfileInviteUseCase: RevokeCompanyProfileInviteUseCase,
    private readonly unassignEmployerFromCompanyUseCase: UnassignEmployerFromCompanyUseCase,
    private readonly unassignEmployeeFromCompanyUseCase: UnassignEmployeeFromCompanyUseCase,
    private readonly resolveEmployerCompanyUseCase: ResolveEmployerCompanyUseCase,
  ) {}

  @Post()
  @Roles(UserProfileType.admin)
  @ApiOperation({ summary: 'Create a company' })
  @ApiBody({ type: CreateCompanyDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    type: CompanySerializer,
  })
  async create(@Body() dto: CreateCompanyDto) {
    return this.createCompanyUseCase.execute(dto);
  }

  @Get()
  @Roles(UserProfileType.admin)
  @ApiOperation({ summary: 'List companies' })
  @ApiResponse({
    status: HttpStatus.OK,
    type: [CompanySerializer],
  })
  async findAll() {
    return this.findAllCompaniesUseCase.execute();
  }

  @Get(':id')
  @Roles(UserProfileType.admin)
  @ApiOperation({ summary: 'Get company by ID' })
  @ApiParam({ name: 'id', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({
    status: HttpStatus.OK,
    type: CompanySerializer,
  })
  async findOne(@Param('id') id: string) {
    return this.findCompanyUseCase.execute(id);
  }

  @Get(':id/employers')
  @Roles(UserProfileType.admin)
  @ApiOperation({ summary: 'List employer profiles assigned to company' })
  @ApiParam({ name: 'id', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({
    status: HttpStatus.OK,
    type: [UserSearchResponseDto],
  })
  async findEmployers(@Param('id') id: string) {
    return this.findCompanyEmployersUseCase.execute(id);
  }

  @Get(':id/employees')
  @Roles(UserProfileType.admin)
  @ApiOperation({ summary: 'List customer profiles assigned to company' })
  @ApiParam({ name: 'id', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({
    status: HttpStatus.OK,
    type: [UserSearchResponseDto],
  })
  async findEmployees(@Param('id') id: string) {
    return this.findCompanyEmployeesUseCase.execute(id);
  }

  @Patch(':id')
  @Roles(UserProfileType.admin)
  @ApiOperation({ summary: 'Update company by ID' })
  @ApiParam({ name: 'id', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiBody({ type: UpdateCompanyDto })
  @ApiResponse({
    status: HttpStatus.OK,
    type: CompanySerializer,
  })
  async update(@Param('id') id: string, @Body() dto: UpdateCompanyDto) {
    return this.updateCompanyUseCase.execute(id, dto);
  }

  @Delete(':id')
  @Roles(UserProfileType.admin)
  @ApiOperation({ summary: 'Delete company by ID' })
  @ApiParam({ name: 'id', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({ status: HttpStatus.OK })
  async delete(@Param('id') id: string) {
    return this.deleteCompanyUseCase.execute(id);
  }

  @Post(':id/employers')
  @Roles(UserProfileType.admin)
  @ApiOperation({ summary: 'Assign employer profile to company' })
  @ApiParam({ name: 'id', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiBody({ type: AssignCompanyEmployeeDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    type: ProfileSerializer,
  })
  async assignEmployer(
    @Param('id') id: string,
    @Body() dto: AssignCompanyEmployeeDto,
  ) {
    return this.assignEmployerToCompanyUseCase.execute({
      companyId: id,
      profileId: dto.profileId,
    });
  }

  @Delete(':id/employers/:profileId')
  @Roles(UserProfileType.admin)
  @ApiOperation({ summary: 'Unassign employer profile from company' })
  @ApiParam({ name: 'id', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiParam({
    name: 'profileId',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ProfileSerializer,
  })
  async unassignEmployer(@Param('profileId') profileId: string) {
    return this.unassignEmployerFromCompanyUseCase.execute(profileId);
  }

  @Post(':companyId/invites')
  @Roles(UserProfileType.admin, UserProfileType.employer)
  @ApiOperation({ summary: 'Create an invite profile for a managed company' })
  @ApiBody({ type: CreateCompanyProfileInviteDto })
  @ApiResponse({ status: HttpStatus.CREATED, type: ProfileSerializer })
  async createInvite(
    @Param('companyId') companyIdParam: string,
    @CurrentUser() user: RequestUser,
    @Body() dto: CreateCompanyProfileInviteDto,
  ) {
    const companyId = this.resolveManagedCompanyId(user, companyIdParam);
    const inviteType = this.resolveAllowedInviteType(user, dto.inviteType);

    return this.createCompanyProfileInviteUseCase.execute({
      companyId,
      invitedByUserId: user.id,
      inviteType,
      data: dto,
    });
  }

  @Post(':companyId/invites/bulk')
  @Roles(UserProfileType.admin, UserProfileType.employer)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiQuery({ name: 'inviteType', enum: ['employee', 'employer'] })
  @ApiOperation({ summary: 'Bulk create invite profiles from CSV' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
      required: ['file'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    type: BulkCompanyProfileInviteResponseDto,
  })
  async bulkCreateInvites(
    @Param('companyId') companyIdParam: string,
    @CurrentUser() user: RequestUser,
    @Query() query: CompanyProfileInviteTypeQueryDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Tenés que subir un archivo CSV');
    }

    const companyId = this.resolveManagedCompanyId(user, companyIdParam);
    const inviteType = this.resolveAllowedInviteType(user, query.inviteType);

    return this.bulkCreateCompanyProfileInvitesUseCase.execute({
      companyId,
      invitedByUserId: user.id,
      inviteType,
      csv: file.buffer.toString('utf8'),
    });
  }

  @Post(':companyId/invites/:profileId/resend')
  @Roles(UserProfileType.admin, UserProfileType.employer)
  @ApiQuery({ name: 'inviteType', enum: ['employee', 'employer'] })
  @ApiOperation({ summary: 'Resend an invite email for a managed company' })
  async resendInvite(
    @Param('companyId') companyIdParam: string,
    @Param('profileId') profileId: string,
    @CurrentUser() user: RequestUser,
    @Query() query: CompanyProfileInviteTypeQueryDto,
  ) {
    const companyId = this.resolveManagedCompanyId(user, companyIdParam);
    const inviteType = this.resolveAllowedInviteType(user, query.inviteType);

    return this.resendCompanyProfileInviteUseCase.execute({
      companyId,
      profileId,
      inviteType,
    });
  }

  @Delete(':companyId/invites/:profileId')
  @Roles(UserProfileType.admin, UserProfileType.employer)
  @ApiQuery({ name: 'inviteType', enum: ['employee', 'employer'] })
  @ApiOperation({ summary: 'Revoke an invite profile for a managed company' })
  async revokeInvite(
    @Param('companyId') companyIdParam: string,
    @Param('profileId') profileId: string,
    @CurrentUser() user: RequestUser,
    @Query() query: CompanyProfileInviteTypeQueryDto,
  ) {
    const companyId = this.resolveManagedCompanyId(user, companyIdParam);
    const inviteType = this.resolveAllowedInviteType(user, query.inviteType);

    return this.revokeCompanyProfileInviteUseCase.execute({
      companyId,
      profileId,
      inviteType,
    });
  }

  @Post(':id/employees')
  @Roles(UserProfileType.admin)
  @ApiOperation({ summary: 'Assign customer profile to company' })
  @ApiParam({ name: 'id', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiBody({ type: AssignCompanyEmployeeDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    type: ProfileSerializer,
  })
  async assignEmployee(
    @Param('id') id: string,
    @Body() dto: AssignCompanyEmployeeDto,
  ) {
    return this.assignEmployeeToCompanyUseCase.execute({
      companyId: id,
      profileId: dto.profileId,
    });
  }

  @Delete(':id/employees/:profileId')
  @Roles(UserProfileType.admin)
  @ApiOperation({ summary: 'Unassign customer profile from company' })
  @ApiParam({ name: 'id', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiParam({
    name: 'profileId',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    type: ProfileSerializer,
  })
  async unassignEmployee(@Param('profileId') profileId: string) {
    return this.unassignEmployeeFromCompanyUseCase.execute(profileId);
  }

  @Get('current/employees')
  @Roles(UserProfileType.admin, UserProfileType.employer)
  @ApiOperation({
    summary: 'List customer profiles assigned to employer company',
  })
  @ApiResponse({
    status: 200,
    type: UserSearchResponseDto,
    isArray: true,
  })
  async findCurrentEmployerEmployees(
    @CurrentUser() user: RequestUser,
  ): Promise<UserSearchResponseDto[]> {
    if (user.hasAdmin) {
      throw new BadRequestException(
        'Las personas admin tienen que indicar una empresa explícita',
      );
    }

    const { companyId } = this.resolveEmployerCompanyUseCase.execute(user);
    return this.findCompanyEmployeesUseCase.execute(companyId);
  }

  @Post('current/employees')
  @Roles(UserProfileType.admin, UserProfileType.employer)
  @ApiOperation({
    summary: 'Assign customer profile to current employer company',
  })
  @ApiBody({ type: AssignCompanyEmployeeDto })
  @ApiResponse({
    status: 201,
    type: ProfileSerializer,
  })
  async assignCurrentEmployerEmployee(
    @CurrentUser() user: RequestUser,
    @Body() dto: AssignCompanyEmployeeDto,
  ) {
    if (user.hasAdmin) {
      throw new BadRequestException(
        'Las personas admin tienen que indicar una empresa explícita',
      );
    }

    const { companyId } = this.resolveEmployerCompanyUseCase.execute(user);
    const result = await this.assignEmployeeToCompanyUseCase.execute({
      companyId,
      profileId: dto.profileId,
    });

    return result.profile;
  }

  private resolveManagedCompanyId(
    user: RequestUser,
    companyIdParam: string,
  ): string {
    const normalized = companyIdParam.trim();

    if (user.hasAdmin) {
      if (normalized === 'current') {
        throw new BadRequestException(
          'Las personas admin tienen que indicar una empresa explícita',
        );
      }

      return normalized;
    }

    if (!user.hasEmployer) {
      throw new BadRequestException(
        'No tenés permisos para gestionar invitaciones',
      );
    }

    if (normalized !== 'current') {
      throw new BadRequestException(
        'Las personas employer solo pueden usar la empresa actual',
      );
    }

    return this.resolveEmployerCompanyUseCase.execute(user).companyId;
  }

  private resolveAllowedInviteType(
    user: RequestUser,
    inviteType: CompanyProfileInviteType,
  ): CompanyProfileInviteType {
    if (user.hasAdmin) {
      return inviteType;
    }

    if (inviteType !== 'employee') {
      throw new BadRequestException(
        'Las personas employer solo pueden invitar employees',
      );
    }

    return inviteType;
  }
}
