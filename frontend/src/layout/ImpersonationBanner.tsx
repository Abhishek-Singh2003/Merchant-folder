import { Alert, LinearProgress, Stack, Typography } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';

const IMPERSONATION_KEY = 'merchant_portal_impersonation';

export interface ImpersonationState {
  merchantId: string;
  expiresAt: string;
}

export function setImpersonation(state: ImpersonationState) {
  sessionStorage.setItem(IMPERSONATION_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event('impersonation-changed'));
}

export function clearImpersonation() {
  sessionStorage.removeItem(IMPERSONATION_KEY);
  window.dispatchEvent(new Event('impersonation-changed'));
}

function readImpersonation(): ImpersonationState | null {
  const raw = sessionStorage.getItem(IMPERSONATION_KEY);
  return raw ? (JSON.parse(raw) as ImpersonationState) : null;
}

export function ImpersonationBanner() {
  const [state, setState] = useState<ImpersonationState | null>(() => readImpersonation());
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const onChange = () => setState(readImpersonation());
    window.addEventListener('impersonation-changed', onChange);
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.removeEventListener('impersonation-changed', onChange);
      window.clearInterval(timer);
    };
  }, []);

  const remaining = useMemo(() => {
    if (!state) return 0;
    return Math.max(0, new Date(state.expiresAt).getTime() - now);
  }, [now, state]);

  useEffect(() => {
    if (state && remaining <= 0) {
      clearImpersonation();
    }
  }, [remaining, state]);

  if (!state || remaining <= 0) {
    return null;
  }

  return (
    <Alert severity="warning" sx={{ borderRadius: 0 }}>
      <Stack spacing={0.75}>
        <Typography fontWeight={700}>Viewing merchant in read-only impersonation mode</Typography>
        <LinearProgress variant="determinate" value={(remaining / (15 * 60 * 1000)) * 100} color="warning" />
      </Stack>
    </Alert>
  );
}
