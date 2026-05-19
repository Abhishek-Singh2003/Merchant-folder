import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Stack,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import SendIcon from '@mui/icons-material/Send';
import { Form, Formik } from 'formik';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import * as Yup from 'yup';
import { apiErrorMessage } from '../../api/http';
import { merchantApi } from '../../api/merchantApi';
import { useAuth } from '../../auth/AuthContext';
import { PageHeader } from '../../components/PageHeader';
import { StatusChip } from '../../components/StatusChip';
import { useToast } from '../../hooks/useToast';
import { DocumentType } from '../../types/domain';

const steps = ['Business', 'Documents', 'Bank', 'Directors', 'Submit'];
const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];

export function OnboardingPage() {
  const { session } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const [activeStep, setActiveStep] = useState(0);
  const [merchantId, setMerchantId] = useState(session?.merchantId ?? sessionStorage.getItem('onboarding_merchant_id') ?? '');
  const merchantQuery = useQuery({ queryKey: ['merchant', merchantId], queryFn: () => merchantApi.get(merchantId), enabled: Boolean(merchantId) });
  const rejectedOnly = merchantQuery.data?.status === 'REJECTED';

  const businessMutation = useMutation({
    mutationFn: async (values: { businessName: string; pan: string; gst: string; gstExpiryDate: string }) =>
      merchantId ? merchantApi.updateBusiness(merchantId, values) : merchantApi.createBusiness(values),
    onSuccess: (merchant) => {
      setMerchantId(merchant.id);
      sessionStorage.setItem('onboarding_merchant_id', merchant.id);
      notify('Business details saved', 'success');
      setActiveStep(1);
      queryClient.invalidateQueries({ queryKey: ['merchant', merchant.id] });
    },
    onError: (error) => notify(apiErrorMessage(error), 'error')
  });

  const uploadMutation = useMutation({
    mutationFn: ({ type, file }: { type: DocumentType; file: File }) => merchantApi.upload(merchantId, type, file),
    onSuccess: () => notify('Document uploaded', 'success'),
    onError: (error) => notify(apiErrorMessage(error), 'error')
  });

  const bankMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: { accountNumber: string; ifsc: string; beneficiaryName: string } }) =>
      merchantApi.bank(id, values),
    onSuccess: () => {
      notify('Bank details saved', 'success');
      setActiveStep(3);
    },
    onError: (error) => notify(apiErrorMessage(error), 'error')
  });

  const directorMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: { fullName: string; pan: string } }) => merchantApi.director(id, values),
    onSuccess: () => notify('Director added', 'success'),
    onError: (error) => notify(apiErrorMessage(error), 'error')
  });

  const submitMutation = useMutation({
    mutationFn: () => merchantApi.submit(merchantId),
    onSuccess: () => {
      notify('Onboarding submitted', 'success');
      queryClient.invalidateQueries({ queryKey: ['merchant', merchantId] });
    },
    onError: (error) => notify(apiErrorMessage(error), 'error')
  });

  const businessInitial = useMemo(
    () => ({ businessName: merchantQuery.data?.businessName ?? '', pan: '', gst: '', gstExpiryDate: '' }),
    [merchantQuery.data?.businessName]
  );

  return (
    <Box>
      <PageHeader title="Merchant Onboarding" subtitle="Complete KYC and operational readiness checks." />
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 3 }}>
        <Card sx={{ flex: 1 }}>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography fontWeight={700}>{merchantQuery.data?.businessName ?? 'New merchant'}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {merchantId || 'Draft not created'}
                </Typography>
              </Box>
              {merchantQuery.data ? <StatusChip value={merchantQuery.data.status} /> : <Chip label="DRAFT" size="small" />}
            </Stack>
          </CardContent>
        </Card>
        <Card sx={{ flex: 1 }}>
          <CardContent>
            <Typography fontWeight={700}>Resubmission policy</Typography>
            <Typography variant="body2" color="text.secondary">
              {rejectedOnly ? 'Only rejected documents are enabled for upload.' : 'Uploads are open while the application is editable.'}
            </Typography>
          </CardContent>
        </Card>
      </Stack>

      <Card>
        <CardContent>
          <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {activeStep === 0 ? (
            <Formik
              enableReinitialize
              initialValues={businessInitial}
              validationSchema={Yup.object({
                businessName: Yup.string().required('Business name is required'),
                pan: Yup.string().matches(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Invalid PAN').required('PAN is required'),
                gst: Yup.string().matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, 'Invalid GST').required('GST is required'),
                gstExpiryDate: Yup.date().min(new Date(), 'GST expiry must be in the future').required('GST expiry is required')
              })}
              onSubmit={(values) => businessMutation.mutate(values)}
            >
              {({ values, errors, touched, handleChange }) => (
                <Form>
                  <Grid container spacing={2}>
                    {(['businessName', 'pan', 'gst', 'gstExpiryDate'] as const).map((field) => (
                      <Grid key={field} item xs={12} md={6}>
                        <TextField
                          name={field}
                          label={{ businessName: 'Business name', pan: 'PAN', gst: 'GST', gstExpiryDate: 'GST expiry date' }[field]}
                          type={field === 'gstExpiryDate' ? 'date' : 'text'}
                          value={values[field]}
                          onChange={handleChange}
                          error={Boolean(touched[field] && errors[field])}
                          helperText={touched[field] && errors[field]}
                          InputLabelProps={field === 'gstExpiryDate' ? { shrink: true } : undefined}
                          fullWidth
                        />
                      </Grid>
                    ))}
                  </Grid>
                  <Button type="submit" variant="contained" sx={{ mt: 3 }} disabled={businessMutation.isPending}>
                    Save and continue
                  </Button>
                </Form>
              )}
            </Formik>
          ) : null}

          {activeStep === 1 ? (
            <Stack spacing={2}>
              {(['PAN', 'GST', 'BANK_PROOF', 'DIRECTOR_ID'] as DocumentType[]).map((type) => (
                <Stack key={type} direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} justifyContent="space-between" sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                  <Box>
                    <Typography fontWeight={700}>{type.replace(/_/g, ' ')}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      PDF, JPG, or PNG up to 10 MB.
                    </Typography>
                  </Box>
                  <Button component="label" startIcon={<CloudUploadIcon />} variant="outlined" disabled={!merchantId || uploadMutation.isPending}>
                    Upload
                    <input
                      hidden
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0];
                        if (!file) return;
                        if (!allowedTypes.includes(file.type) || file.size > 10 * 1024 * 1024) {
                          notify('Use PDF, JPG, or PNG under 10 MB', 'error');
                          return;
                        }
                        uploadMutation.mutate({ type, file });
                      }}
                    />
                  </Button>
                </Stack>
              ))}
              <Button variant="contained" onClick={() => setActiveStep(2)}>
                Continue
              </Button>
            </Stack>
          ) : null}

          {activeStep === 2 ? (
            <Formik
              initialValues={{ accountNumber: '', ifsc: '', beneficiaryName: '' }}
              validationSchema={Yup.object({
                accountNumber: Yup.string().matches(/^[0-9]{9,18}$/, 'Invalid account number').required('Account number is required'),
                ifsc: Yup.string().matches(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC').required('IFSC is required'),
                beneficiaryName: Yup.string().required('Beneficiary is required')
              })}
              onSubmit={(values) => bankMutation.mutate({ id: merchantId, values })}
            >
              {({ values, errors, touched, handleChange }) => (
                <Form>
                  <Grid container spacing={2}>
                    {(['accountNumber', 'ifsc', 'beneficiaryName'] as const).map((field) => (
                      <Grid key={field} item xs={12} md={4}>
                        <TextField name={field} label={{ accountNumber: 'Account number', ifsc: 'IFSC', beneficiaryName: 'Beneficiary name' }[field]} value={values[field]} onChange={handleChange} error={Boolean(touched[field] && errors[field])} helperText={touched[field] && errors[field]} fullWidth />
                      </Grid>
                    ))}
                  </Grid>
                  <Button type="submit" variant="contained" sx={{ mt: 3 }}>
                    Save bank
                  </Button>
                </Form>
              )}
            </Formik>
          ) : null}

          {activeStep === 3 ? (
            <Formik
              initialValues={{ fullName: '', pan: '' }}
              validationSchema={Yup.object({
                fullName: Yup.string().required('Director name is required'),
                pan: Yup.string().matches(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Invalid PAN').required('PAN is required')
              })}
              onSubmit={(values, helpers) => directorMutation.mutate({ id: merchantId, values }, { onSuccess: () => helpers.resetForm() })}
            >
              {({ values, errors, touched, handleChange }) => (
                <Form>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <TextField name="fullName" label="Director name" value={values.fullName} onChange={handleChange} error={Boolean(touched.fullName && errors.fullName)} helperText={touched.fullName && errors.fullName} fullWidth />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField name="pan" label="Director PAN" value={values.pan} onChange={handleChange} error={Boolean(touched.pan && errors.pan)} helperText={touched.pan && errors.pan} fullWidth />
                    </Grid>
                  </Grid>
                  <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
                    <Button type="submit" variant="outlined">
                      Add director
                    </Button>
                    <Button variant="contained" onClick={() => setActiveStep(4)}>
                      Continue
                    </Button>
                  </Stack>
                </Form>
              )}
            </Formik>
          ) : null}

          {activeStep === 4 ? (
            <Stack spacing={2} alignItems="flex-start">
              <Typography color="text.secondary">Submit the application to move it into review.</Typography>
              <Button variant="contained" startIcon={<SendIcon />} onClick={() => submitMutation.mutate()} disabled={!merchantId || submitMutation.isPending}>
                Submit onboarding
              </Button>
            </Stack>
          ) : null}
        </CardContent>
      </Card>
    </Box>
  );
}
