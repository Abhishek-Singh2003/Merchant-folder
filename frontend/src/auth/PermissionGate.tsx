import { PropsWithChildren } from 'react';
import { Permission } from '../types/domain';
import { useAuth } from './AuthContext';

interface PermissionGateProps {
  anyOf: Permission[];
  fallback?: React.ReactNode;
}

export function PermissionGate({ anyOf, fallback = null, children }: PropsWithChildren<PermissionGateProps>) {
  const { session } = useAuth();
  if (!session || !anyOf.some((permission) => session.permissions.includes(permission))) {
    return <>{fallback}</>;
  }
  return <>{children}</>;
}
