export function formatPrice(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ORDER_STATUS_STEPS = [
  { key: 'order_placed', label: 'Order Placed', desc: 'We received your order' },
  { key: 'order_confirmed', label: 'Order Confirmed', desc: 'Dark store accepted it' },
  { key: 'preparing_order', label: 'Preparing Order', desc: 'Picking fresh items' },
  { key: 'packed', label: 'Packed', desc: 'Quality checked & sealed' },
  { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'Rider is on the way' },
  { key: 'delivered', label: 'Delivered', desc: 'Enjoy your groceries!' },
];

export const ORDER_STATUS_BADGES = {
  order_placed: { label: 'Order Placed', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  order_confirmed: { label: 'Confirmed', className: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  preparing_order: { label: 'Preparing', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  packed: { label: 'Packed', className: 'bg-yellow-50 text-yellow-800 border-yellow-300' },
  out_for_delivery: { label: 'Out for Delivery', className: 'bg-orange-50 text-orange-700 border-orange-200' },
  delivered: { label: 'Delivered', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  cancelled: { label: 'Cancelled', className: 'bg-red-50 text-red-700 border-red-200' },
};

export const DELIVERY_WORKFLOW_STEPS = [
  { key: 'assigned', label: 'Assigned' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'picked_up', label: 'Picked Up' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];
