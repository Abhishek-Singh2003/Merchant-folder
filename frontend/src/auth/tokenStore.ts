import axios from 'axios';
import { config } from '../app/config';
import { Permission, Role, UserSession } from '../types/domain';

const SESSION_KEY = 'merchant_portal_session';

function base64UrlDecode(value: string): string {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
  return decodeURIComponent(
    atob(padded)
      .split('')
      .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
      .join('')
  );
}

export function decodeJwt(token: string): Omit<UserSession, 'accessToken' | 'refreshToken' | 'roles'> {
  const payload = JSON.parse(base64UrlDecode(token.split('.')[1] ?? 'e30=')) as {
    uid?: string;
    sub?: string;
    permissions?: Permission[];
    roles?: Role[];
    merchantId?: string;
  };
  return {
    userId: payload.uid ?? '',
    username: payload.sub ?? '',
    permissions: payload.permissions ?? [],
    merchantId: payload.merchantId
  };
}

function inferRoles(permissions: Permission[], merchantId?: string): Role[] {
  if (permissions.includes('admin:action') && permissions.includes('impersonate:create')) {
    return ['SUPER_ADMIN'];
  }
  if (permissions.includes('merchant:approve') && permissions.includes('settlement:trigger')) {
    return ['OPS_ADMIN'];
  }
  if (permissions.includes('merchant:approve')) {
    return ['RISK_ANALYST'];
  }
  if (permissions.includes('merchant:update') && merchantId) {
    return ['MERCHANT_OWNER'];
  }
  return ['MERCHANT_VIEWER'];
}

export const tokenStore = {
  getSession(): UserSession | null {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as UserSession) : null;
  },
  setSession(token: string, refreshToken?: string): UserSession {
    const decoded = decodeJwt(token);
    const session: UserSession = {
      ...decoded,
      roles: inferRoles(decoded.permissions, decoded.merchantId),
      accessToken: token,
      refreshToken
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  },
  getAccessToken(): string | null {
    return this.getSession()?.accessToken ?? null;
  },
  async refresh(): Promise<string | null> {
    const refreshToken = this.getSession()?.refreshToken;
    if (!refreshToken) {
      return null;
    }
    const response = await axios.post<{ accessToken: string; refreshToken?: string }>(
      `${config.apiBaseUrl}/auth/refresh`,
      { refreshToken },
      { withCredentials: true }
    );
    return this.setSession(response.data.accessToken, response.data.refreshToken ?? refreshToken).accessToken;
  },
  clear() {
    sessionStorage.removeItem(SESSION_KEY);
  }
};
