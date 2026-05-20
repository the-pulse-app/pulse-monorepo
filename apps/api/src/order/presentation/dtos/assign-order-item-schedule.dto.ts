import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import { OrderItemActivityItemDto } from './order-item-activity-items.dto';

export class AssignOrderItemScheduleRequestDto {
  @ApiProperty({
    description: 'Schedule slot ID to assign to the order item',
    example: '123e4567-e89b-12d3-a456-426614174111',
  })
  @IsUUID()
  scheduleSlotId: string;
}

export class AssignOrderItemScheduleResponseDto {
  @ApiProperty({ example: 'Horario asignado con éxito' })
  message: string;

  @ApiProperty({
    description: 'Updated order item',
    type: () => OrderItemActivityItemDto,
  })
  item: OrderItemActivityItemDto;
}
