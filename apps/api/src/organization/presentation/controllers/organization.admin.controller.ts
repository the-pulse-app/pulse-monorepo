import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Param,
  UseGuards,
  Req,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { CreateOrganizationUseCase } from '../../application/use-cases/create-organization.use-case';
import { FindOrganizationUseCase } from '../../application/use-cases/find-organization.use-case';
import { UpdateOrganizationUseCase } from '../../application/use-cases/update-organization.use-case';
import { CreateOrganizationDto } from '../dtos/create-organization.dto';
import { UpdateOrganizationDto } from '../dtos/update-organization.dto';
import { OrganizationSerializer } from '../serializers/organization.serializer';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import type { RequestUser } from '@/auth/types/request-user.interface';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import { Roles } from '@/auth/decorators/roles.decorator';
import { UserProfileType } from '@prisma/client';
import { RolesGuard } from '@/auth/guards/roles.guard';

@ApiTags('Admin - Organizations')
@ApiBearerAuth()
@Controller('organizations-admin')
@UseGuards(SupabaseAuthGuard)
export class OrganizationController {
  constructor(
    private readonly createOrganizationUseCase: CreateOrganizationUseCase,
    private readonly findOrganizationUseCase: FindOrganizationUseCase,
    private readonly updateOrganizationUseCase: UpdateOrganizationUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new organization' })
  @ApiBody({
    type: CreateOrganizationDto,
    description: 'Organization creation data',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Organization successfully created',
    type: OrganizationSerializer,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description:
      'Organization name already exists or user already owns an organization',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Valid authentication token required',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad Request - Invalid organization data',
  })
  @UseGuards(RolesGuard)
  @Roles(UserProfileType.organizer, UserProfileType.admin)
  async create(
    @Body() createOrganizationDto: CreateOrganizationDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.createOrganizationUseCase.execute(
      user.profiles.organizer.id,
      createOrganizationDto,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get organization by ID' })
  @ApiParam({
    name: 'id',
    description: 'Organization UUID',
    example: 'uuid-string',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organization found',
    type: OrganizationSerializer,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Organization not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Valid authentication token required',
  })
  async findOne(@Param('id') id: string) {
    return this.findOrganizationUseCase.execute(id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all organizations' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of organizations',
    type: [OrganizationSerializer],
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Valid authentication token required',
  })
  async findAll() {
    return this.findOrganizationUseCase.findAll();
  }

  @Get('my/organization')
  @ApiOperation({ summary: "Get current user's organization" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "User's organization found",
    type: OrganizationSerializer,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User does not own an organization',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Valid authentication token required',
  })
  async findMyOrganization(@Req() req) {
    const user = req.user as RequestUser;
    return this.findOrganizationUseCase.findByOwnerId(
      user.profiles.organizer.id,
    );
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update organization' })
  @ApiParam({
    name: 'id',
    description: 'Organization UUID',
    example: 'uuid-string',
  })
  @ApiBody({
    type: UpdateOrganizationDto,
    description: 'Organization update data',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organization successfully updated',
    type: OrganizationSerializer,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Organization not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Forbidden - You can only update your own organization',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Valid authentication token required',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad Request - Invalid organization data',
  })
  async update(
    @Param('id') id: string,
    @Body() updateOrganizationDto: UpdateOrganizationDto,
    @Req() req,
  ) {
    const user = req.user as RequestUser;
    return this.updateOrganizationUseCase.execute(
      id,
      user?.profiles?.organizer?.id,
      updateOrganizationDto,
    );
  }
}
