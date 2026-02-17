import { Injectable } from '@nestjs/common';
import { Order, OrderItem } from '@prisma/client';

export interface ValidationResult {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  reason?: string;
}

@Injectable()
export class OrderDomainService {
  validateOrderCreation(orderData: Partial<Order>): ValidationResult {
    if (!orderData.userId) {
      return {
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        reason: 'User ID is required',
      };
    }

    if (!orderData.activityId) {
      return {
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        reason: 'Activity ID is required',
      };
    }

    if (!orderData.subtotal || Number(orderData.subtotal) <= 0) {
      return {
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        reason: 'Order amount must be greater than 0',
      };
    }

    if (!orderData.total || Number(orderData.total) <= 0) {
      return {
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        reason: 'Order total must be greater than 0',
      };
    }

    return {
      canCreate: true,
      canUpdate: true,
      canDelete: true,
    };
  }

  validateOrderUpdate(
    existingOrder: Order,
    updateData: Partial<Order>,
  ): ValidationResult {
    // Note: Order status is managed through payments/external systems
    // For now, we allow updates unless specifically restricted by business rules

    if (updateData.subtotal && Number(updateData.subtotal) <= 0) {
      return {
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        reason: 'Order amount must be greater than 0',
      };
    }

    if (updateData.total && Number(updateData.total) <= 0) {
      return {
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        reason: 'Order total must be greater than 0',
      };
    }

    return {
      canCreate: true,
      canUpdate: true,
      canDelete: true,
    };
  }

  validateOrderDeletion(order: Order): ValidationResult {
    // Note: Order status is managed through payments/external systems
    // For now, we allow deletions unless specifically restricted by business rules

    return {
      canCreate: true,
      canUpdate: true,
      canDelete: true,
    };
  }

  calculateOrderTotal(orderItems: OrderItem[]): number {
    return orderItems.reduce((total, item) => {
      return total + Number(item.totalPrice);
    }, 0);
  }

  validateOrderItem(orderItem: Partial<OrderItem>): ValidationResult {
    if (!orderItem.sellableId) {
      return {
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        reason: 'Sellable ID is required',
      };
    }

    if (!orderItem.quantity || orderItem.quantity <= 0) {
      return {
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        reason: 'Quantity must be greater than 0',
      };
    }

    if (!orderItem.unitPrice || Number(orderItem.unitPrice) <= 0) {
      return {
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        reason: 'Unit price must be greater than 0',
      };
    }

    return {
      canCreate: true,
      canUpdate: true,
      canDelete: true,
    };
  }
}
