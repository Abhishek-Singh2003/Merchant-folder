import { Component, ErrorInfo, PropsWithChildren, ReactNode } from 'react';
import { Alert, Box, Button, Typography } from '@mui/material';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<PropsWithChildren, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Intentionally empty: avoid emitting sensitive user/session data to logs.
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <Box sx={{ p: 4 }}>
          <Alert severity="error" sx={{ mb: 2 }}>
            This view could not be loaded.
          </Alert>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Try refreshing the page or return to the dashboard.
          </Typography>
          <Button variant="contained" onClick={() => this.setState({ hasError: false })}>
            Try again
          </Button>
        </Box>
      );
    }
    return this.props.children;
  }
}
