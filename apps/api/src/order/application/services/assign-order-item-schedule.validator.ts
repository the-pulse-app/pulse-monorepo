import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrderStatus, SellableType } from '@prisma/client';
import {
  AssignOrderItemScheduleResult,
  OrderItemScheduleAssignmentContext,
  OrderItemScheduleAssignmentItem,
  OrderItemScheduleAssignmentSlot,
} from '@/order/application/types/order.types';

type ValidationStatus =
  | 'ok'
  | 'not_found'
  | 'not_owner'
  | 'order_not_approved'
  | 'not_access'
  | 'already_assigned'
  | 'scanned'
  | 'slot_not_found'
  | 'slot_wrong_activity'
  | 'slot_unavailable'
  | 'insufficient_capacity';

type FailureStatus = Exclude<ValidationStatus, 'ok'> | 'update_failed';

@Injectable()
export class AssignOrderItemScheduleValidator {
  assertContextIsAssignable(
    context: OrderItemScheduleAssignmentContext,
    requesterUserId: string,
  ): asserts context is {
    orderItem: OrderItemScheduleAssignmentItem;
    scheduleSlot: OrderItemScheduleAssignmentSlot;
  } {
    const status = this.validateContext(context, requesterUserId);

    if (status !== 'ok') {
      this.throwForStatus(status);
    }
  }

  assertPersistenceResult(
    result: AssignOrderItemScheduleResult,
  ): asserts result is Extract<
    AssignOrderItemScheduleResult,
    { status: 'ok' }
  > {
    if (result.status !== 'ok') {
      this.throwForStatus(result.status);
    }
  }

  private validateContext(
    context: OrderItemScheduleAssignmentContext,
    requesterUserId: string,
  ): ValidationStatus {
    const { orderItem, scheduleSlot } = context;

    if (!orderItem) {
      return 'not_found';
    }

    const ownerUserId = orderItem.userId ?? orderItem.order.userId;
    if (ownerUserId !== requesterUserId) {
      return 'not_owner';
    }

    if (orderItem.order.status !== OrderStatus.approved) {
      return 'order_not_approved';
    }

    if (orderItem.sellable.type !== SellableType.access) {
      return 'not_access';
    }

    if (orderItem.scheduleSlotId) {
      return 'already_assigned';
    }

    if (orderItem.scannedAt) {
      return 'scanned';
    }

    if (!scheduleSlot) {
      return 'slot_not_found';
    }

    if (scheduleSlot.schedule.activityId !== orderItem.activityId) {
      return 'slot_wrong_activity';
    }

    if (!scheduleSlot.isActive || scheduleSlot.startDate <= new Date()) {
      return 'slot_unavailable';
    }

    if (scheduleSlot.availableOccupancy < orderItem.quantity) {
      return 'insufficient_capacity';
    }

    return 'ok';
  }

  private throwForStatus(status: FailureStatus): never {
    const errorByStatus: Record<FailureStatus, () => Error> = {
      not_found: () => new NotFoundException('No encontramos el ticket'),
      not_owner: () => new BadRequestException('Este ticket no te pertenece'),
      order_not_approved: () =>
        new BadRequestException(
          'Solo podés elegir fecha para tickets aprobados',
        ),
      not_access: () =>
        new BadRequestException(
          'Solo podés elegir fecha para tickets de acceso',
        ),
      already_assigned: () =>
        new BadRequestException('Este ticket ya tiene fecha asignada'),
      scanned: () => new BadRequestException('Este ticket ya fue escaneado'),
      slot_not_found: () => new NotFoundException('No encontramos el horario'),
      slot_wrong_activity: () =>
        new BadRequestException('Este horario no pertenece a esta actividad'),
      slot_unavailable: () =>
        new BadRequestException('Este horario no está disponible'),
      insufficient_capacity: () =>
        new BadRequestException(
          'El cupo del horario cambió mientras elegías. Probá con otro horario.',
        ),
      update_failed: () =>
        new BadRequestException(
          'No pudimos asignar el horario. Intentá de nuevo.',
        ),
    };

    throw errorByStatus[status]();
  }
}
