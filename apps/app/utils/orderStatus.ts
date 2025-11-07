export type OrderStatus = 'approved' | 'pending' | 'paid' | 'cancelled' | 'failed';

export interface OrderStatusInfo {
  label: string;
  isPaid: boolean;
  color: 'success' | 'warning' | 'error' | 'neutral';
}

/**
 * Centralized function to get order status information
 * Maps various status values to consistent display information
 */
export function getOrderStatusInfo(status: string): OrderStatusInfo {
  const normalizedStatus = status?.toLowerCase();

  switch (normalizedStatus) {
    case 'approved':
    case 'paid':
      return {
        label: 'Pagado',
        isPaid: true,
        color: 'success',
      };

    case 'pending':
      return {
        label: 'Pendiente',
        isPaid: false,
        color: 'warning',
      };

    case 'cancelled':
      return {
        label: 'Cancelado',
        isPaid: false,
        color: 'error',
      };

    case 'failed':
      return {
        label: 'Fallido',
        isPaid: false,
        color: 'error',
      };

    default:
      return {
        label: 'Desconocido',
        isPaid: false,
        color: 'neutral',
      };
  }
}

/**
 * Check if an order is considered paid/successful
 */
export function isOrderPaid(status: string): boolean {
  return getOrderStatusInfo(status).isPaid;
}