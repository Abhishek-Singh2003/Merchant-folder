import { Chip } from '@mui/material';

const colorByStatus: Record<string, 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info'> = {
  DRAFT: 'default',
  SUBMITTED: 'info',
  UNDER_REVIEW: 'warning',
  APPROVED: 'success',
  REJECTED: 'error',
  BLOCKED: 'error',
  SUCCESS: 'success',
  FAILED: 'error',
  PENDING: 'warning',
  REFUNDED: 'secondary',
  PARTIALLY_REFUNDED: 'info'
};

export function StatusChip({ value }: { value: string }) {
  return <Chip size="small" label={value.replace(/_/g, ' ')} color={colorByStatus[value] ?? 'default'} />;
}
