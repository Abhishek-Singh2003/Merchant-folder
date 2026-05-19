import { Box, Button, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, Grid, Stack, TextField, Typography } from '@mui/material';
import BlockIcon from '@mui/icons-material/Block';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import PaymentsIcon from '@mui/icons-material/Payments';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import PasswordIcon from '@mui/icons-material/Password';
import { Form, Formik } from 'formik';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useState } from 'react';
import * as Yup from 'yup';
import { adminApi } from '../../api/adminApi';
import { apiErrorMessage } from '../../api/http';
import { merchantApi } from '../../api/merchantApi';
import { PermissionGate } from '../../auth/PermissionGate';
import { PageHeader } from '../../components/PageHeader';
import { PageSkeleton } from '../../components/LoadingState';
import { StatusChip } from '../../components/StatusChip';
import { useToast } from '../../hooks/useToast';
import { setImpersonation } from '../../layout/ImpersonationBanner';

export function AdminMerchantDetailsPage() {
  const { merchantId = '' } = useParams();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [impersonateOpen, setImpersonateOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const merchant = useQuery({ queryKey: ['merchant', merchantId], queryFn: () => merchantApi.get(merchantId), enabled: Boolean(merchantId) });
  const diff = useQuery({ queryKey: ['merchant-diff', merchantId], queryFn: () => adminApi.diff(merchantId), enabled: Boolean(merchantId) });
  const risk = useQuery({ queryKey: ['merchant-risk', merchantId], queryFn: () => adminApi.riskFlags(merchantId), enabled: Boolean(merchantId) });

  const action = (fn: (id: string) => Promise<void>, success: string) =>
    useMutation({
      mutationFn: () => fn(merchantId),
      onSuccess: () => {
        notify(success, 'success');
        queryClient.invalidateQueries({ queryKey: ['merchant', merchantId] });
      },
      onError: (error) => notify(apiErrorMessage(error), 'error')
    });

  const approve = action(adminApi.approve, 'Merchant approved');
  const block = useMutation({
    mutationFn: (blocked: boolean) => adminApi.block(merchantId, blocked),
    onSuccess: () => {
      notify('Merchant status updated', 'success');
      queryClient.invalidateQueries({ queryKey: ['merchant', merchantId] });
    },
    onError: (error) => notify(apiErrorMessage(error), 'error')
  });
  const settlement = action(adminApi.triggerSettlement, 'Settlement triggered');
  const reject = useMutation({
    mutationFn: (reason: string) => adminApi.reject(merchantId, reason),
    onSuccess: () => {
      notify('Merchant rejected', 'success');
      setRejectOpen(false);
      queryClient.invalidateQueries({ queryKey: ['merchant', merchantId] });
    },
    onError: (error) => notify(apiErrorMessage(error), 'error')
  });
  const impersonate = useMutation({
    mutationFn: (reason: string) => adminApi.impersonate(merchantId, reason),
    onSuccess: (session) => {
      setImpersonation({ merchantId: session.merchantId, expiresAt: session.expiresAt });
      setImpersonateOpen(false);
      notify('Impersonation started', 'success');
    },
    onError: (error) => notify(apiErrorMessage(error), 'error')
  });
  const reset2fa = useMutation({
    mutationFn: adminApi.reset2fa,
    onSuccess: () => {
      notify('2FA reset', 'success');
      setResetOpen(false);
    },
    onError: (error) => notify(apiErrorMessage(error), 'error')
  });

  if (merchant.isLoading || !merchant.data) {
    return <PageSkeleton />;
  }

  return (
    <Box>
      <PageHeader title={merchant.data.businessName} subtitle={merchant.data.id} />
      <Grid container spacing={2}>
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography fontWeight={700}>Status</Typography>
                  <StatusChip value={merchant.data.status} />
                </Stack>
                <Typography>PAN: {merchant.data.panMasked}</Typography>
                <Typography>GST: {merchant.data.gstMasked}</Typography>
                <Typography color={merchant.data.gstExpiryWithinOneYear ? 'warning.main' : 'text.secondary'}>
                  GST expiry flag: {merchant.data.gstExpiryWithinOneYear ? 'Within one year' : 'Clear'}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography fontWeight={700} sx={{ mb: 2 }}>
                Admin actions
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} flexWrap="wrap">
                <PermissionGate anyOf={['merchant:approve']}>
                  <Button startIcon={<CheckCircleIcon />} variant="contained" onClick={() => approve.mutate()}>
                    Approve
                  </Button>
                  <Button color="error" variant="outlined" onClick={() => setRejectOpen(true)}>
                    Reject
                  </Button>
                </PermissionGate>
                <PermissionGate anyOf={['admin:action']}>
                  <Button startIcon={<BlockIcon />} variant="outlined" onClick={() => block.mutate(merchant.data.status !== 'BLOCKED')}>
                    {merchant.data.status === 'BLOCKED' ? 'Unblock' : 'Block'}
                  </Button>
                  <Button startIcon={<PasswordIcon />} variant="outlined" onClick={() => setResetOpen(true)}>
                    Reset 2FA
                  </Button>
                </PermissionGate>
                <PermissionGate anyOf={['settlement:trigger']}>
                  <Button startIcon={<PaymentsIcon />} variant="outlined" onClick={() => settlement.mutate()}>
                    Trigger settlement
                  </Button>
                </PermissionGate>
                <PermissionGate anyOf={['impersonate:create']}>
                  <Button startIcon={<PersonSearchIcon />} variant="outlined" onClick={() => setImpersonateOpen(true)}>
                    Impersonate
                  </Button>
                </PermissionGate>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography fontWeight={700} sx={{ mb: 2 }}>
                Risk flags
              </Typography>
              <Stack spacing={1}>
                {(risk.data ?? []).length ? (risk.data ?? []).map((flag) => <Typography key={flag}>{flag}</Typography>) : <Typography color="text.secondary">No active risk flags</Typography>}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <CompareArrowsIcon color="primary" />
                <Typography fontWeight={700}>Diff comparison</Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Latest
              </Typography>
              <Box component="pre" sx={{ whiteSpace: 'pre-wrap', bgcolor: 'background.default', p: 2, borderRadius: 2, maxHeight: 160, overflow: 'auto' }}>
                {diff.data?.latestSubmission ?? 'No diff available'}
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
                Previous
              </Typography>
              <Box component="pre" sx={{ whiteSpace: 'pre-wrap', bgcolor: 'background.default', p: 2, borderRadius: 2, maxHeight: 160, overflow: 'auto' }}>
                {diff.data?.previousSubmission ?? 'No previous snapshot'}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Dialog open={rejectOpen} onClose={() => setRejectOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Reject merchant</DialogTitle>
        <Formik initialValues={{ reason: '' }} validationSchema={Yup.object({ reason: Yup.string().min(10).required('Reason is required') })} onSubmit={(values) => reject.mutate(values.reason)}>
          {({ values, errors, touched, handleChange }) => (
            <Form>
              <DialogContent>
                <TextField name="reason" label="Reason" value={values.reason} onChange={handleChange} error={Boolean(touched.reason && errors.reason)} helperText={touched.reason && errors.reason} fullWidth multiline minRows={3} />
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setRejectOpen(false)}>Cancel</Button>
                <Button type="submit" color="error" variant="contained">
                  Reject
                </Button>
              </DialogActions>
            </Form>
          )}
        </Formik>
      </Dialog>

      <Dialog open={impersonateOpen} onClose={() => setImpersonateOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Impersonate merchant</DialogTitle>
        <Formik initialValues={{ reason: '' }} validationSchema={Yup.object({ reason: Yup.string().min(10).required('Reason is required') })} onSubmit={(values) => impersonate.mutate(values.reason)}>
          {({ values, errors, touched, handleChange }) => (
            <Form>
              <DialogContent>
                <TextField name="reason" label="Reason" value={values.reason} onChange={handleChange} error={Boolean(touched.reason && errors.reason)} helperText={touched.reason && errors.reason} fullWidth multiline minRows={3} />
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setImpersonateOpen(false)}>Cancel</Button>
                <Button type="submit" variant="contained">
                  Start
                </Button>
              </DialogActions>
            </Form>
          )}
        </Formik>
      </Dialog>

      <Dialog open={resetOpen} onClose={() => setResetOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Reset user 2FA</DialogTitle>
        <Formik initialValues={{ userId: '' }} validationSchema={Yup.object({ userId: Yup.string().uuid('Enter a valid user ID').required('User ID is required') })} onSubmit={(values) => reset2fa.mutate(values.userId)}>
          {({ values, errors, touched, handleChange }) => (
            <Form>
              <DialogContent>
                <TextField name="userId" label="User ID" value={values.userId} onChange={handleChange} error={Boolean(touched.userId && errors.userId)} helperText={touched.userId && errors.userId} fullWidth />
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setResetOpen(false)}>Cancel</Button>
                <Button type="submit" variant="contained">
                  Reset
                </Button>
              </DialogActions>
            </Form>
          )}
        </Formik>
      </Dialog>
    </Box>
  );
}
