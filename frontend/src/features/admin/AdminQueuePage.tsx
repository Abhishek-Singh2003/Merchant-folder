import { Box, Button, Card, CardContent, Stack, Table, TableBody, TableCell, TableHead, TablePagination, TableRow, Typography } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { apiErrorMessage } from '../../api/http';
import { PermissionGate } from '../../auth/PermissionGate';
import { PageHeader } from '../../components/PageHeader';
import { StatusChip } from '../../components/StatusChip';
import { TableSkeleton } from '../../components/LoadingState';
import { useToast } from '../../hooks/useToast';
import { useState } from 'react';

export function AdminQueuePage() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const queue = useQuery({ queryKey: ['approval-queue', page, size], queryFn: () => adminApi.approvalQueue(page, size) });
  const underReview = useMutation({
    mutationFn: adminApi.underReview,
    onSuccess: () => {
      notify('Merchant moved under review', 'success');
      queryClient.invalidateQueries({ queryKey: ['approval-queue'] });
    },
    onError: (error) => notify(apiErrorMessage(error), 'error')
  });

  return (
    <Box>
      <PageHeader title="Approval Queue" subtitle="Submitted merchants awaiting operations review." />
      <Card>
        <CardContent sx={{ p: 0 }}>
          {queue.isLoading ? (
            <Box sx={{ p: 2 }}>
              <TableSkeleton />
            </Box>
          ) : (
            <>
              <Box sx={{ overflowX: 'auto' }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Merchant</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Risk flags</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(queue.data?.content ?? []).map((merchant) => (
                      <TableRow key={merchant.id} hover>
                        <TableCell>
                          <Typography fontWeight={700}>{merchant.businessName}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {merchant.id}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <StatusChip value={merchant.status} />
                        </TableCell>
                        <TableCell>{merchant.riskFlags.length ? merchant.riskFlags.join(', ') : 'None'}</TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={1} justifyContent="flex-end">
                            <Button size="small" component={RouterLink} to={`/admin/merchants/${merchant.id}`} startIcon={<VisibilityIcon />}>
                              View
                            </Button>
                            <PermissionGate anyOf={['merchant:approve']}>
                              <Button size="small" variant="outlined" onClick={() => underReview.mutate(merchant.id)}>
                                Review
                              </Button>
                            </PermissionGate>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
              <TablePagination
                component="div"
                count={queue.data?.totalElements ?? 0}
                page={page}
                rowsPerPage={size}
                onPageChange={(_, next) => setPage(next)}
                onRowsPerPageChange={(event) => {
                  setSize(Number(event.target.value));
                  setPage(0);
                }}
              />
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
