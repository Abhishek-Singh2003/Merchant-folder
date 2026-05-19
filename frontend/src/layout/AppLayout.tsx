import {
  AppBar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import PaymentsIcon from '@mui/icons-material/Payments';
import SecurityIcon from '@mui/icons-material/Security';
import SettingsEthernetIcon from '@mui/icons-material/SettingsEthernet';
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';
import { ReactNode, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Permission } from '../types/domain';
import { ImpersonationBanner } from './ImpersonationBanner';

const drawerWidth = 272;

const navItems: Array<{ label: string; path: string; icon: ReactNode; permissions: Permission[] }> = [
  { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon />, permissions: ['merchant:view'] },
  { label: 'Onboarding', path: '/onboarding', icon: <FactCheckIcon />, permissions: ['merchant:update'] },
  { label: 'Webhooks', path: '/webhooks', icon: <SettingsEthernetIcon />, permissions: ['merchant:update'] },
  { label: 'Admin Queue', path: '/admin/queue', icon: <SupervisorAccountIcon />, permissions: ['merchant:approve'] },
  { label: 'Risk', path: '/admin/risk', icon: <SecurityIcon />, permissions: ['merchant:approve'] },
  { label: 'Audit', path: '/admin/audit', icon: <PaymentsIcon />, permissions: ['audit:view'] }
];

export function AppLayout() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const compact = useMediaQuery('(max-width:900px)');
  const [open, setOpen] = useState(false);
  const allowed = navItems.filter((item) => item.permissions.some((permission) => session?.permissions.includes(permission)));

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar sx={{ minHeight: 72 }}>
        <Box>
          <Typography variant="h3">Merchant Portal</Typography>
          <Typography variant="caption" color="text.secondary">
            Fintech operations
          </Typography>
        </Box>
      </Toolbar>
      <Divider />
      <List sx={{ px: 1.5, py: 2, flex: 1 }}>
        {allowed.map((item) => (
          <ListItemButton
            key={item.path}
            component={NavLink}
            to={item.path}
            onClick={() => setOpen(false)}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              '&.active': { bgcolor: 'primary.main', color: 'primary.contrastText', '& .MuiListItemIcon-root': { color: 'inherit' } }
            }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="fixed" elevation={0} color="inherit" sx={{ borderBottom: '1px solid', borderColor: 'divider', ml: { md: `${drawerWidth}px` } }}>
        <Toolbar sx={{ minHeight: 72 }}>
          {compact ? (
            <IconButton aria-label="open navigation" onClick={() => setOpen(true)} edge="start" sx={{ mr: 1 }}>
              <MenuIcon />
            </IconButton>
          ) : null}
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ width: '100%' }}>
            <Box>
              <Typography fontWeight={700}>{session?.username}</Typography>
              <Typography variant="caption" color="text.secondary">
                {session?.roles.join(', ')}
              </Typography>
            </Box>
            <IconButton
              aria-label="logout"
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              <LogoutIcon />
            </IconButton>
          </Stack>
        </Toolbar>
      </AppBar>
      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        <Drawer variant="temporary" open={open} onClose={() => setOpen(false)} ModalProps={{ keepMounted: true }} sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: drawerWidth } }}>
          {drawer}
        </Drawer>
        <Drawer variant="permanent" sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' } }} open>
          {drawer}
        </Drawer>
      </Box>
      <Box component="main" sx={{ flexGrow: 1, minWidth: 0 }}>
        <Toolbar sx={{ minHeight: 72 }} />
        <ImpersonationBanner />
        <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1440, mx: 'auto' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
