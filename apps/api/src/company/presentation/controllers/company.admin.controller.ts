import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { UserProfileType } from '@prisma/client';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import { Roles } from '@/auth/decorators/roles.decorator';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import type { RequestUser } from '@/auth/types/request-user.interface';
import { AssignEmployeeToCompanyUseCase } from '@/company/application/use-cases/assign-employee-to-company.use-case';
import { AssignEmployerToCompanyUseCase } from '@/company/application/use-cases/assign-employer-to-company.use-case';
import { CreateCompanyUseCase } from '@/company/application/use-cases/create-company.use-case';
import { DeleteCompanyUseCase } from '@/company/application/use-cases/delete-company.use-case';
import { FindAllCompaniesUseCase } from '@/company/application/use-cases/find-all-companies.use-case';
import { FindCompanyEmployeesUseCase } from '@/company/application/use-cases/find-company-employees.use-case';
import { FindCompanyEmployersUseCase } from '@/company/application/use-cases/find-company-employers.use-case';
import { FindCompanyUseCase } from '@/company/application/use-cases/find-company.use-case';
import { ResolveEmployerCompanyUseCase } from '@/company/application/use-cases/resolve-employer-company.use-case';
import { UnassignEmployeeFromCompanyUseCase } from '@/company/application/use-cases/unassign-employee-from-company.use-case';
import { UnassignEmployerFromCompanyUseCase } from '@/company/application/use-cases/unassign-employer-from-company.use-case';
import { UpdateCompanyUseCase } from '@/company/application/use-cases/update-company.use-case';
import { AssignCompanyEmployeeDto } from '@/company/presentation/dtos/assign-company-employee.dto';
import { CreateCompanyDto } from '@/company/presentation/dtos/create-company.dto';
import { UpdateCompanyDto } from '@/company/presentation/dtos/update-company.dto';
import { CompanySerializer } from '@/company/presentation/serializers/company.serializer';
import { UserSearchResponseDto } from '@/profile/presentation/dtos/user-search-response.dto';
import { ProfileSerializer } from '@/profile/presentation/serializers/profile.serializer';

@ApiTags('Admin - Companies', 'Employer - Companies')
@ApiBearerAuth()
@Controller()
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
    private readonly assignEmployerToCompanyUseCase: AssignEmployerToCompanyUseCase,
    private readonly assignEmployeeToCompanyUseCase: AssignEmployeeToCompanyUseCase,
    private readonly unassignEmployerFromCompanyUseCase: UnassignEmployerFromCompanyUseCase,
    private readonly unassignEmployeeFromCompanyUseCase: UnassignEmployeeFromCompanyUseCase,
    private readonly resolveEmployerCompanyUseCase: ResolveEmployerCompanyUseCase,
  ) {}

  @Post('companies-admin')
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

  @Get('companies-admin')
  @Roles(UserProfileType.admin)
  @ApiOperation({ summary: 'List companies' })
  @ApiResponse({
    status: HttpStatus.OK,
    type: [CompanySerializer],
  })
  async findAll() {
    return this.findAllCompaniesUseCase.execute();
  }

  @Get('companies-admin/:id')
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

  @Get('companies-admin/:id/employers')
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

  @Get('companies-admin/:id/employees')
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

  @Patch('companies-admin/:id')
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

  @Delete('companies-admin/:id')
  @Roles(UserProfileType.admin)
  @ApiOperation({ summary: 'Delete company by ID' })
  @ApiParam({ name: 'id', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({ status: HttpStatus.OK })
  async delete(@Param('id') id: string) {
    return this.deleteCompanyUseCase.execute(id);
  }

  @Post('companies-admin/:id/employers')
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

  @Delete('companies-admin/:id/employers/:profileId')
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

  @Post('companies-admin/:id/employees')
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

  @Delete('companies-admin/:id/employees/:profileId')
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

  @Get('companies-employer/current/employees')
  @Roles(UserProfileType.employer)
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
    const { companyId } = this.resolveEmployerCompanyUseCase.execute(user);
    return this.findCompanyEmployeesUseCase.execute(companyId);
  }

  @Post('companies-employer/current/employees')
  @Roles(UserProfileType.employer)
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
    const { companyId } = this.resolveEmployerCompanyUseCase.execute(user);
    const result = await this.assignEmployeeToCompanyUseCase.execute({
      companyId,
      profileId: dto.profileId,
    });

    return result.profile;
  }
}
