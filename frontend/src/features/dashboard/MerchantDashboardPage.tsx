import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import ReplayIcon from '@mui/icons-material/Replay';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { apiErrorMessage } from '../../api/http';
import { dashboardApi, TransactionFilters } from '../../api/dashboardApi';
import { useAuth } from '../../auth/AuthContext';
import { PermissionGate } from '../../auth/PermissionGate';
import { PageHeader } from '../../components/PageHeader';
import { StatusChip } from '../../components/StatusChip';
import { TableSkeleton } from '../../components/LoadingState';
import { useToast } from '../../hooks/useToast';
import { PaymentMode, PaymentStatus, Transaction } from '../../types/domain';
import { RefundModal } from './RefundModal';

const statuses: Array<PaymentStatus | ''> = ['', 'SUCCESS', 'FAILED', 'PENDING', 'REFUNDED', 'PARTIALLY_REFUNDED'];
const modes: Array<PaymentMode | ''> = ['', 'CARD', 'UPI', 'NETBANKING', 'WALLET'];

function formatMoney(value: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value);
}

export function MerchantDashboardPage() {
  const { session } = useAuth();
  const merchantId = session?.merchantId ?? sessionStorage.getItem('onboarding_merchant_id') ?? '10000000-0000-0000-0000-000000000001';
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [refundTarget, setRefundTarget] = useState<Transaction | null>(null);
  const [filters, setFilters] = useState<TransactionFilters>({ page: 0, size: 10, status: '', paymentMode: '' });
  const kpiQuery = useQuery({ queryKey: ['kpis', merchantId], queryFn: () => dashboardApi.kpis(merchantId), enabled: Boolean(merchantId) });
  const txnQuery = useQuery({ queryKey: ['transactions', merchantId, filters], queryFn: () => dashboardApi.transactions(merchantId, filters), enabled: Boolean(merchantId) });
  const refundMutation = useMutation({
    mutationFn: ({ transactionId, amount, idempotencyKey }: { transactionId: string; amount: string; idempotencyKey: string }) =>
      dashboardApi.refund(merchantId, transactionId, amount, idempotencyKey),
    onSuccess: () => {
      notify('Refund created', 'success');
      setRefundTarget(null);
      queryClient.invalidateQueries({ queryKey: ['transactions', merchantId] });
      queryClient.invalidateQueries({ queryKey: ['kpis', merchantId] });
    },
    onError: (error) => notify(apiErrorMessage(error), 'error')
  });

  const kpiCards = [
    { label: "Today's volume", value: formatMoney(kpiQuery.data?.todaysVolume ?? 0) },
    { label: 'Success rate', value: `${Math.round((kpiQuery.data?.successRate ?? 0) * 100)}%` },
    { label: 'Avg ticket size', value: formatMoney(kpiQuery.data?.avgTicketSize ?? 0) },
    { label: 'Refund ratio', value: `${Math.round((kpiQuery.data?.refundRatio ?? 0) * 100)}%` }
  ];

  return (
    <Box>
      <PageHeader
        title="Merchant Dashboard"
        subtitle="Payments, refunds, settlements, and operational health."
        action={
          <Button variant="outlined" startIcon={<DownloadIcon />} href={dashboardApi.settlementUrl(merchantId)}>
            Settlement CSV
          </Button>
        }
      />
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {kpiCards.map((card) => (
          <Grid key={card.label} item xs={12} sm={6} lg={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" variant="body2">
                  {card.label}
                </Typography>
                <Typography variant="h2" sx={{ mt: 1 }}>
                  {card.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={2}>
              <TextField label="From" type="datetime-local" InputLabelProps={{ shrink: true }} fullWidth onChange={(event) => setFilters((prev) => ({ ...prev, from: event.target.value ? new Date(event.target.value).toISOString() : undefined, page: 0 }))} />
            </Grid>
            <Grid item xs={12} md={2}>
              <TextField label="To" type="datetime-local" InputLabelProps={{ shrink: true }} fullWidth onChange={(event) => setFilters((prev) => ({ ...prev, to: event.target.value ? new Date(event.target.value).toISOString() : undefined, page: 0 }))} />
            </Grid>
            <Grid item xs={12} md={2}>
              <TextField select label="Status" value={filters.status} fullWidth onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value as PaymentStatus | '', page: 0 }))}>
                {statuses.map((status) => (
                  <MenuItem key={status || 'all'} value={status}>
                    {status || 'All'}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={2}>
              <TextField select label="Mode" value={filters.paymentMode} fullWidth onChange={(event) => setFilters((prev) => ({ ...prev, paymentMode: event.target.value as PaymentMode | '', page: 0 }))}>
                {modes.map((mode) => (
                  <MenuItem key={mode || 'all'} value={mode}>
                    {mode || 'All'}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={2}>
              <TextField label="Min amount" value={filters.minAmount ?? ''} fullWidth onChange={(event) => setFilters((prev) => ({ ...prev, minAmount: event.target.value, page: 0 }))} />
            </Grid>
            <Grid item xs={12} md={2}>
              <TextField label="Max amount" value={filters.maxAmount ?? ''} fullWidth onChange={(event) => setFilters((prev) => ({ ...prev, maxAmount: event.target.value, page: 0 }))} />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ p: 0 }}>
          {txnQuery.isLoading ? (
            <Box sx={{ p: 2 }}>
              <TableSkeleton />
            </Box>
          ) : (
            <>
              <Box sx={{ overflowX: 'auto' }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Transaction</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Refunded</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Mode</TableCell>
                      <TableCell>Time</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(txnQuery.data?.content ?? []).map((transaction) => (
                      <TableRow key={transaction.id} hover>
                        <TableCell>{transaction.id}</TableCell>
                        <TableCell>{formatMoney(transaction.amount)}</TableCell>
                        <TableCell>{formatMoney(transaction.refundedAmount)}</TableCell>
                        <TableCell>
                          <StatusChip value={transaction.status} />
                        </TableCell>
                        <TableCell>{transaction.paymentMode}</TableCell>
                        <TableCell>{new Date(transaction.occurredAt).toLocaleString()}</TableCell>
                        <TableCell align="right">
                          <PermissionGate anyOf={['refund:create']}>
                            <Button size="small" startIcon={<ReplayIcon />} onClick={() => setRefundTarget(transaction)} disabled={transaction.status === 'FAILED' || transaction.status === 'PENDING'}>
                              Refund
                            </Button>
                          </PermissionGate>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
              <TablePagination
                component="div"
                count={txnQuery.data?.totalElements ?? 0}
                page={filters.page}
                rowsPerPage={filters.size}
                onPageChange={(_, page) => setFilters((prev) => ({ ...prev, page }))}
                onRowsPerPageChange={(event) => setFilters((prev) => ({ ...prev, size: Number(event.target.value), page: 0 }))}
              />
            </>
          )}
        </CardContent>
      </Card>
      <RefundModal
        transaction={refundTarget}
        open={Boolean(refundTarget)}
        onClose={() => setRefundTarget(null)}
        onSubmit={(amount, idempotencyKey) => {
          if (!refundTarget) return;
          refundMutation.mutate({ transactionId: refundTarget.id, amount, idempotencyKey });
        }}
      />
    </Box>
  );
}
