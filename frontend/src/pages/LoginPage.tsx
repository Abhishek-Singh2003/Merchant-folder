import { Box, Button, Card, CardContent, Container, Stack, TextField, Typography } from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import { Form, Formik } from 'formik';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import * as Yup from 'yup';
import { apiErrorMessage } from '../api/http';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../hooks/useToast';

const schema = Yup.object({
  username: Yup.string().email('Enter a valid email').required('Email is required'),
  password: Yup.string().min(8, 'Use at least 8 characters').required('Password is required'),
  totpCode: Yup.string().matches(/^\d{0,6}$/, 'Enter a 6 digit code')
});

export function LoginPage() {
  const { login, session } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { notify } = useToast();
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/dashboard';

  if (session) {
    return <Navigate to={from} replace />;
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'grid', placeItems: 'center', p: 2 }}>
      <Container maxWidth="sm">
        <Stack spacing={3} alignItems="center" sx={{ mb: 3 }}>
          <Box sx={{ width: 56, height: 56, borderRadius: 2, bgcolor: 'primary.main', color: 'primary.contrastText', display: 'grid', placeItems: 'center' }}>
            <LockOutlinedIcon />
          </Box>
          <Box textAlign="center">
            <Typography variant="h1">Merchant Portal</Typography>
            <Typography color="text.secondary">Secure operations console</Typography>
          </Box>
        </Stack>
        <Card>
          <CardContent sx={{ p: 4 }}>
            <Formik
              initialValues={{ username: '', password: '', totpCode: '' }}
              validationSchema={schema}
              onSubmit={async (values, helpers) => {
                try {
                  await login(values);
                  notify('Signed in', 'success');
                  navigate(from, { replace: true });
                } catch (error) {
                  helpers.setSubmitting(false);
                  notify(apiErrorMessage(error), 'error');
                }
              }}
            >
              {({ values, errors, touched, handleChange, isSubmitting }) => {
                const adminFlow = values.username.toLowerCase().includes('admin');
                return (
                  <Form noValidate>
                    <Stack spacing={2.5}>
                      <TextField
                        name="username"
                        label="Email"
                        value={values.username}
                        onChange={handleChange}
                        error={Boolean(touched.username && errors.username)}
                        helperText={touched.username && errors.username}
                        autoComplete="username"
                        fullWidth
                      />
                      <TextField
                        name="password"
                        label="Password"
                        type="password"
                        value={values.password}
                        onChange={handleChange}
                        error={Boolean(touched.password && errors.password)}
                        helperText={touched.password && errors.password}
                        autoComplete="current-password"
                        fullWidth
                      />
                      {adminFlow ? (
                        <TextField
                          name="totpCode"
                          label="Authenticator code"
                          value={values.totpCode}
                          onChange={handleChange}
                          error={Boolean(touched.totpCode && errors.totpCode)}
                          helperText={touched.totpCode && errors.totpCode}
                          inputProps={{ inputMode: 'numeric', maxLength: 6 }}
                          InputProps={{ startAdornment: <VerifiedUserIcon color="action" sx={{ mr: 1 }} /> }}
                          fullWidth
                        />
                      ) : null}
                      <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
                        Sign in
                      </Button>
                    </Stack>
                  </Form>
                );
              }}
            </Formik>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
