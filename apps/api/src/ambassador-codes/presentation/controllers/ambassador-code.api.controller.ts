import {
  Controller,
  Patch,
  Param,
  Body,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { UserProfileType } from '@prisma/client';
import { CurrentUser } from '@/auth/decorators/current-user.decorator';
import type { RequestUser } from '@/auth/types/request-user.interface';
import { UpdateAmbassadorCodeUseCase } from '@/ambassador-codes/application/use-cases/update-ambassador-code.use-case';
import {
  UpdateAmbassadorCodeRequestDto,
  UpdateAmbassadorCodeResponseDto,
} from '@/ambassador-codes/presentation/dtos/update-ambassador-code.dto';
import { AmbassadorCodeRepositoryInterface } from '@/ambassador-codes/domain/interfaces/ambassador-code.repository-interface';

@ApiTags('Ambassador Codes')
@Controller('ambassador-codes')
@UseGuards(SupabaseAuthGuard, RolesGuard)
@Roles(UserProfileType.admin, UserProfileType.organizer)
export class AmbassadorCodesController {
  constructor(
    private readonly ambassadorCodeRepository: AmbassadorCodeRepositoryInterface,
    private readonly updateAmbassadorCodeUseCase: UpdateAmbassadorCodeUseCase,
  ) {}

  @Patch(':id')
  @ApiOperation({ summary: 'Activate or invalidate ambassador code' })
  @ApiParam({
    name: 'id',
    description: 'Ambassador code ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Ambassador code updated successfully',
    type: UpdateAmbassadorCodeResponseDto,
  })
  async update(
    @Param('id') id: string,
    @Body() body: UpdateAmbassadorCodeRequestDto,
    @CurrentUser() user: RequestUser,
  ): Promise<UpdateAmbassadorCodeResponseDto> {
    const existing = await this.ambassadorCodeRepository.findById(id);

    if (!existing) {
      throw new BadRequestException('Ambassador code not found');
    }

    if (!user.hasAdmin) {
      const organizerId = user.profiles.organizer?.id;
      if (!organizerId || existing.activity.organizerId !== organizerId) {
        throw new BadRequestException('Access denied');
      }
    }

    await this.updateAmbassadorCodeUseCase.execute(id, {
      isActive: body.isActive,
    });

    return {
      message: 'Ambassador code updated successfully',
    };
  }
}
