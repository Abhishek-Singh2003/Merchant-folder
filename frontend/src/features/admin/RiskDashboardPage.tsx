import { Box, Card, CardContent, Grid, LinearProgress, Stack, Typography } from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/adminApi';
import { PageHeader } from '../../components/PageHeader';
import { StatusChip } from '../../components/StatusChip';

export function RiskDashboardPage() {
  const queue = useQuery({ queryKey: ['risk-queue'], queryFn: () => adminApi.approvalQueue(0, 50) });
  const merchants = queue.data?.content ?? [];
  const expiring = merchants.filter((merchant) => merchant.gstExpiryWithinOneYear).length;
  const flagged = merchants.filter((merchant) => merchant.riskFlags.length).length;

  return (
    <Box>
      <PageHeader title="Risk Dashboard" subtitle="Merchant review signals and operational exceptions." />
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={1} alignItems="center">
                <WarningAmberIcon color="warning" />
                <Typography fontWeight={700}>Flagged merchants</Typography>
              </Stack>
              <Typography variant="h2" sx={{ mt: 1 }}>
                {flagged}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography fontWeight={700}>GST expiry within one year</Typography>
              <Typography variant="h2" sx={{ mt: 1 }}>
                {expiring}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography fontWeight={700}>Queue risk density</Typography>
              <LinearProgress variant="determinate" value={merchants.length ? (flagged / merchants.length) * 100 : 0} sx={{ mt: 2, height: 10, borderRadius: 5 }} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Card>
        <CardContent>
          <Stack spacing={2}>
            {merchants.map((merchant) => (
              <Stack key={merchant.id} direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={1} sx={{ pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Box>
                  <Typography fontWeight={700}>{merchant.businessName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {merchant.riskFlags.join(', ') || 'No flags'}
                  </Typography>
                </Box>
                <StatusChip value={merchant.status} />
              </Stack>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
