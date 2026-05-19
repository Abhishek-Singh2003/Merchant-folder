import { Box, Skeleton, Stack } from '@mui/material';

export function TableSkeleton() {
  return (
    <Stack spacing={1.5}>
      {Array.from({ length: 7 }).map((_, index) => (
        <Skeleton key={index} variant="rounded" height={48} />
      ))}
    </Stack>
  );
}

export function PageSkeleton() {
  return (
    <Box>
      <Skeleton width={260} height={44} />
      <Skeleton width="60%" height={24} sx={{ mb: 3 }} />
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Skeleton variant="rounded" height={140} sx={{ flex: 1 }} />
        <Skeleton variant="rounded" height={140} sx={{ flex: 1 }} />
        <Skeleton variant="rounded" height={140} sx={{ flex: 1 }} />
      </Stack>
    </Box>
  );
}
