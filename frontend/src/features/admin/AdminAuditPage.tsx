import { Box, Card, CardContent, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { adminApi } from '../../api/adminApi';
import { PageHeader } from '../../components/PageHeader';
import { TableSkeleton } from '../../components/LoadingState';

export function AdminAuditPage() {
  const [targetId, setTargetId] = useState('');
  const audit = useQuery({ queryKey: ['audit', targetId], queryFn: () => adminApi.audit(targetId || undefined), retry: false });

  return (
    <Box>
      <PageHeader title="Audit Logs" subtitle="Append-only administrative and merchant activity trail." />
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <TextField label="Target ID" value={targetId} onChange={(event) => setTargetId(event.target.value)} fullWidth />
        </CardContent>
      </Card>
      <Card>
        <CardContent sx={{ p: 0 }}>
          {audit.isLoading ? (
            <Box sx={{ p: 2 }}>
              <TableSkeleton />
            </Box>
          ) : audit.isError ? (
            <Box sx={{ p: 3 }}>
              <Typography color="text.secondary">Audit endpoint is not available in this environment.</Typography>
            </Box>
          ) : (
            <Box sx={{ overflowX: 'auto' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Action</TableCell>
                    <TableCell>Actor</TableCell>
                    <TableCell>Target</TableCell>
                    <TableCell>IP</TableCell>
                    <TableCell>When</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(audit.data?.content ?? []).map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>{entry.action}</TableCell>
                      <TableCell>{entry.actorUserId}</TableCell>
                      <TableCell>{entry.targetType}: {entry.targetId}</TableCell>
                      <TableCell>{entry.ipAddress}</TableCell>
                      <TableCell>{new Date(entry.createdAt).toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
