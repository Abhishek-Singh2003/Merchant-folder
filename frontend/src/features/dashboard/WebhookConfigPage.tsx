import { Box, Button, Card, CardContent, Checkbox, FormControlLabel, Grid, Slider, Stack, Switch, TextField, Typography } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import SaveIcon from '@mui/icons-material/Save';
import { Form, Formik } from 'formik';
import { useMutation, useQuery } from '@tanstack/react-query';
import * as Yup from 'yup';
import { webhookApi, WebhookConfig } from '../../api/webhookApi';
import { PageHeader } from '../../components/PageHeader';
import { PageSkeleton } from '../../components/LoadingState';
import { useToast } from '../../hooks/useToast';

const events = ['payment.success', 'payment.failed', 'refund.succeeded', 'settlement.created'];

export function WebhookConfigPage() {
  const { notify } = useToast();
  const query = useQuery({ queryKey: ['webhook-config'], queryFn: webhookApi.get });
  const save = useMutation({ mutationFn: webhookApi.save, onSuccess: () => notify('Webhook configuration saved', 'success') });
  const test = useMutation({ mutationFn: webhookApi.test, onSuccess: (result) => notify(result.ok ? 'Test webhook delivered' : 'Endpoint URL is required', result.ok ? 'success' : 'warning') });

  if (query.isLoading || !query.data) {
    return <PageSkeleton />;
  }

  return (
    <Box>
      <PageHeader title="Webhook Configuration" subtitle="Delivery endpoint, event subscriptions, and retry behavior." />
      <Card>
        <CardContent>
          <Formik<WebhookConfig>
            initialValues={query.data}
            validationSchema={Yup.object({
              endpointUrl: Yup.string().url('Enter a valid URL').required('Endpoint URL is required'),
              retryCount: Yup.number().min(0).max(10),
              retryBackoffSeconds: Yup.number().min(5).max(600)
            })}
            onSubmit={(values) => save.mutate(values)}
          >
            {({ values, errors, touched, handleChange, setFieldValue }) => (
              <Form>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={8}>
                    <Stack spacing={2.5}>
                      <TextField name="endpointUrl" label="Endpoint URL" value={values.endpointUrl} onChange={handleChange} error={Boolean(touched.endpointUrl && errors.endpointUrl)} helperText={touched.endpointUrl && errors.endpointUrl} fullWidth />
                      <TextField name="signingSecretMasked" label="Signing secret" value={values.signingSecretMasked || 'whsec_********'} onChange={handleChange} fullWidth />
                      <FormControlLabel control={<Switch checked={values.enabled} onChange={(event) => setFieldValue('enabled', event.target.checked)} />} label="Enabled" />
                    </Stack>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography fontWeight={700} sx={{ mb: 1 }}>
                      Events
                    </Typography>
                    <Stack>
                      {events.map((eventName) => (
                        <FormControlLabel
                          key={eventName}
                          control={<Checkbox checked={values.events.includes(eventName)} onChange={(event) => setFieldValue('events', event.target.checked ? [...values.events, eventName] : values.events.filter((item) => item !== eventName))} />}
                          label={eventName}
                        />
                      ))}
                    </Stack>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography fontWeight={700}>Retry attempts: {values.retryCount}</Typography>
                    <Slider min={0} max={10} step={1} value={values.retryCount} onChange={(_, value) => setFieldValue('retryCount', value)} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography fontWeight={700}>Backoff seconds: {values.retryBackoffSeconds}</Typography>
                    <Slider min={5} max={600} step={5} value={values.retryBackoffSeconds} onChange={(_, value) => setFieldValue('retryBackoffSeconds', value)} />
                  </Grid>
                </Grid>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 3 }}>
                  <Button type="submit" variant="contained" startIcon={<SaveIcon />} disabled={save.isPending}>
                    Save
                  </Button>
                  <Button variant="outlined" startIcon={<SendIcon />} onClick={() => test.mutate(values)} disabled={test.isPending}>
                    Test webhook
                  </Button>
                </Stack>
              </Form>
            )}
          </Formik>
        </CardContent>
      </Card>
    </Box>
  );
}
