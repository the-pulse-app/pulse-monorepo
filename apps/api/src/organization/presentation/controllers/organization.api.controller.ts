import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  BypassAuth,
  SupabaseAuthGuard,
} from '@/auth/guards/supabase-auth.guard';
import { FindOrganizationProfileUseCase } from '@/organization/application/use-cases/find-organization-profile.use-case';
import { OrganizationProfileResponseDto } from '@/organization/presentation/dtos/organization-profile-response.dto';

@ApiTags('organizations')
@Controller('organizations')
export class OrganizationApiController {
  constructor(
    private readonly findOrganizationProfileUseCase: FindOrganizationProfileUseCase,
  ) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get public organization by ID' })
  @ApiParam({
    name: 'id',
    description: 'Organization UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Organization profile retrieved successfully',
    type: OrganizationProfileResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  @UseGuards(SupabaseAuthGuard)
  @BypassAuth(true)
  async findOne(
    @Param('id') id: string,
  ): Promise<OrganizationProfileResponseDto> {
    return this.findOrganizationProfileUseCase.execute(id);
  }
}
