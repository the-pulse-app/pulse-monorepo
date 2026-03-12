import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { CreateScheduleUseCase } from '@/schedule/application/use-cases/create-schedule.use-case';
import { UpdateScheduleUseCase } from '@/schedule/application/use-cases/update-schedule.use-case';
import { DeleteScheduleUseCase } from '@/schedule/application/use-cases/delete-schedule.use-case';
import { FindScheduleUseCase } from '@/schedule/application/use-cases/find-schedule.use-case';
import { UpdateScheduleSlotUseCase } from '@/schedule/application/use-cases/update-schedule-slot.use-case';
import { DeleteScheduleSlotUseCase } from '@/schedule/application/use-cases/delete-schedule-slot.use-case';
import { CreateScheduleRequestDto } from '../dtos/create-schedule.dto';
import { UpdateScheduleRequestDto } from '../dtos/update-schedule.dto';
import {
  UpdateScheduleSlotRequestDto,
  UpdateScheduleSlotResponseDto,
  DeleteScheduleSlotResponseDto,
} from '../dtos/update-schedule-slot.dto';
import {
  CreateScheduleResponseDto,
  UpdateScheduleResponseDto,
  DeleteScheduleResponseDto,
  ScheduleResponseDto,
  ScheduleListResponseDto,
} from '../dtos/schedule-response.dto';
import { ScheduleSerializer } from '../serializers/schedule.serializer';
import { UserProfileType } from '@prisma/client';
import { SupabaseAuthGuard } from '@/auth/guards/supabase-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';

@ApiTags('schedules')
@Controller('schedules')
@UseGuards(SupabaseAuthGuard, RolesGuard)
@Roles(UserProfileType.admin, UserProfileType.organizer)
@ApiBearerAuth()
export class ScheduleAdminController {
  constructor(
    private readonly createScheduleUseCase: CreateScheduleUseCase,
    private readonly updateScheduleUseCase: UpdateScheduleUseCase,
    private readonly deleteScheduleUseCase: DeleteScheduleUseCase,
    private readonly findScheduleUseCase: FindScheduleUseCase,
    private readonly updateScheduleSlotUseCase: UpdateScheduleSlotUseCase,
    private readonly deleteScheduleSlotUseCase: DeleteScheduleSlotUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new schedule' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Schedule created successfully',
    type: CreateScheduleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid schedule data',
  })
  async createSchedule(
    @Body() createScheduleDto: CreateScheduleRequestDto,
  ): Promise<CreateScheduleResponseDto> {
    const response = await this.createScheduleUseCase.execute({
      activityId: createScheduleDto.activityId,
      type: createScheduleDto.type,
      name: createScheduleDto.name,
      description: createScheduleDto.description,
      occurrences: createScheduleDto.occurrences,
      recurrencePattern: createScheduleDto.recurrencePattern,
      recurrenceStart: createScheduleDto.recurrenceStart,
      recurrenceEnd: createScheduleDto.recurrenceEnd,
      recurrenceConfig: createScheduleDto.recurrenceConfig,
    });

    return ScheduleSerializer.toCreateResponseDto(response);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get schedule by ID' })
  @ApiParam({ name: 'id', description: 'Schedule ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Schedule found',
    type: ScheduleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Schedule not found',
  })
  async getScheduleById(@Param('id') id: string): Promise<ScheduleResponseDto> {
    const scheduleWithSlots = await this.findScheduleUseCase.findById(id);
    return ScheduleSerializer.toScheduleWithSlotsResponseDto(scheduleWithSlots);
  }

  @Get()
  @ApiOperation({ summary: 'Get schedules by activity ID' })
  @ApiQuery({
    name: 'activityId',
    description: 'Activity ID to filter schedules',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Schedules found',
    type: ScheduleListResponseDto,
  })
  async getSchedulesByActivityId(
    @Query('activityId') activityId: string,
  ): Promise<ScheduleListResponseDto> {
    const schedulesWithSlots =
      await this.findScheduleUseCase.findByActivityId(activityId);
    return ScheduleSerializer.toListResponseDto(schedulesWithSlots);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update schedule' })
  @ApiParam({ name: 'id', description: 'Schedule ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Schedule updated successfully',
    type: UpdateScheduleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Schedule not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Cannot modify schedule with sold items',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid schedule data',
  })
  async updateSchedule(
    @Param('id') id: string,
    @Body() updateScheduleDto: UpdateScheduleRequestDto,
  ): Promise<UpdateScheduleResponseDto> {
    const response = await this.updateScheduleUseCase.execute(id, {
      type: updateScheduleDto.type,
      name: updateScheduleDto.name,
      description: updateScheduleDto.description,
      occurrences: updateScheduleDto.occurrences,
      recurrencePattern: updateScheduleDto.recurrencePattern,
      recurrenceStart: updateScheduleDto.recurrenceStart,
      recurrenceEnd: updateScheduleDto.recurrenceEnd,
      recurrenceConfig: updateScheduleDto.recurrenceConfig,
    });

    return ScheduleSerializer.toUpdateResponseDto(response);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete schedule' })
  @ApiParam({ name: 'id', description: 'Schedule ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Schedule deleted successfully',
    type: DeleteScheduleResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Schedule not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Cannot delete schedule with sold items',
  })
  async deleteSchedule(
    @Param('id') id: string,
  ): Promise<DeleteScheduleResponseDto> {
    const response = await this.deleteScheduleUseCase.execute(id);
    return ScheduleSerializer.toDeleteResponseDto(response);
  }

  @Put('slots/:slotId')
  @ApiOperation({ summary: 'Update schedule slot' })
  @ApiParam({ name: 'slotId', description: 'Schedule slot ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Schedule slot updated successfully',
    type: UpdateScheduleSlotResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Schedule slot not found',
  })
  async updateScheduleSlot(
    @Param('slotId') slotId: string,
    @Body() updateSlotDto: UpdateScheduleSlotRequestDto,
  ): Promise<UpdateScheduleSlotResponseDto> {
    const updatedSlot = await this.updateScheduleSlotUseCase.execute(slotId, {
      isActive: updateSlotDto.isActive,
      maxOccupancy: updateSlotDto.maxOccupancy,
      availableOccupancy: updateSlotDto.availableOccupancy,
    });

    return {
      message: 'Schedule slot updated successfully',
      slot: ScheduleSerializer.toSlotResponseDto(updatedSlot),
    };
  }

  @Delete('slots/:slotId')
  @ApiOperation({ summary: 'Delete schedule slot' })
  @ApiParam({ name: 'slotId', description: 'Schedule slot ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Schedule slot deleted successfully',
    type: DeleteScheduleSlotResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Schedule slot not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Cannot delete schedule slot with existing orders',
  })
  async deleteScheduleSlot(
    @Param('slotId') slotId: string,
  ): Promise<DeleteScheduleSlotResponseDto> {
    return this.deleteScheduleSlotUseCase.execute(slotId);
  }
}
