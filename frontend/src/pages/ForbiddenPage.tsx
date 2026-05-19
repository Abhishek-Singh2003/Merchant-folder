import { Box, Button, Container, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export function ForbiddenPage() {
  return (
    <Container maxWidth="sm">
      <Box sx={{ minHeight: '70vh', display: 'grid', placeItems: 'center', textAlign: 'center' }}>
        <Box>
          <Typography variant="h1" sx={{ mb: 1 }}>
            403
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            You do not have permission to access this page.
          </Typography>
          <Button component={RouterLink} to="/dashboard" variant="contained">
            Return to dashboard
          </Button>
        </Box>
      </Box>
    </Container>
  );
}
