import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { Transaction } from '../../types/domain';

export function RefundModal({
  transaction,
  open,
  onClose,
  onSubmit
}: {
  transaction: Transaction | null;
  open: boolean;
  onClose: () => void;
  onSubmit: (amount: string, idempotencyKey: string) => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Refund transaction</DialogTitle>
      <Formik
        enableReinitialize
        initialValues={{ amount: transaction ? String(transaction.amount - transaction.refundedAmount) : '', idempotencyKey: crypto.randomUUID() }}
        validationSchema={Yup.object({
          amount: Yup.number().min(0.01, 'Minimum refund is 0.01').required('Amount is required'),
          idempotencyKey: Yup.string().required('Idempotency key is required')
        })}
        onSubmit={(values) => onSubmit(values.amount, values.idempotencyKey)}
      >
        {({ values, errors, touched, handleChange }) => (
          <Form>
            <DialogContent sx={{ display: 'grid', gap: 2 }}>
              <TextField name="amount" label="Amount" value={values.amount} onChange={handleChange} error={Boolean(touched.amount && errors.amount)} helperText={touched.amount && errors.amount} fullWidth />
              <TextField name="idempotencyKey" label="Idempotency key" value={values.idempotencyKey} onChange={handleChange} error={Boolean(touched.idempotencyKey && errors.idempotencyKey)} helperText={touched.idempotencyKey && errors.idempotencyKey} fullWidth />
            </DialogContent>
            <DialogActions>
              <Button onClick={onClose}>Cancel</Button>
              <Button type="submit" variant="contained">
                Create refund
              </Button>
            </DialogActions>
          </Form>
        )}
      </Formik>
    </Dialog>
  );
}
