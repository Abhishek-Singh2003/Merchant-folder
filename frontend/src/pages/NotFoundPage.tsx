import { Box, Button, Container, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <Container maxWidth="sm">
      <Box sx={{ minHeight: '70vh', display: 'grid', placeItems: 'center', textAlign: 'center' }}>
        <Box>
          <Typography variant="h1" sx={{ mb: 1 }}>
            Not found
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            The requested page does not exist.
          </Typography>
          <Button component={RouterLink} to="/dashboard" variant="contained">
            Go home
          </Button>
        </Box>
      </Box>
    </Container>
  );
}
