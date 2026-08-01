export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  processing: 'Processing',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  ready_for_pickup: 'Ready for Pickup',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const ORDER_STATUS_STEPS = [
  'processing',
  'shipped',
  'out_for_delivery',
  'delivered',
] as const;

export const PICKUP_STEPS = [
  'processing',
  'ready_for_pickup',
  'delivered',
] as const;

export function getProgressStep(status: string, isPickup: boolean): number {
  const steps = isPickup
    ? ['processing', 'ready_for_pickup', 'delivered']
    : ['processing', 'shipped', 'out_for_delivery', 'delivered'];
  const idx = steps.indexOf(status);
  return idx >= 0 ? idx : 0;
}
