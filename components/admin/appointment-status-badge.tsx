import { cn } from '@/lib/utils/cn';
import type { AppointmentStatus } from '@/lib/types';

interface AppointmentStatusBadgeProps {
  status: AppointmentStatus;
  className?: string;
}

const statusConfig: Record<AppointmentStatus, { label: string; className: string }> = {
  pending: {
    label: 'En attente',
    className: 'bg-warning-50 text-warning-700 border-warning-200',
  },
  confirmed: {
    label: 'Confirmé',
    className: 'bg-success-50 text-success-700 border-success-200',
  },
  cancelled: {
    label: 'Annulé',
    className: 'bg-error-50 text-error-700 border-error-200',
  },
  completed: {
    label: 'Terminé',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

export function AppointmentStatusBadge({ status, className }: AppointmentStatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}

// Export pour utilisation dans les selects
export const appointmentStatusOptions: { value: AppointmentStatus; label: string }[] = [
  { value: 'pending', label: 'En attente' },
  { value: 'confirmed', label: 'Confirmé' },
  { value: 'cancelled', label: 'Annulé' },
  { value: 'completed', label: 'Terminé' },
];
