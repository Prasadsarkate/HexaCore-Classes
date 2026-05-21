import { NextResponse, type NextRequest } from 'next/server';

import { isPublicRoute } from './src/constants/routes';

function isAdminRoute(path: string): boolean {
  return path === '/admin' || path.startsWith('/admin/');
}

function isSuperAdminRoute(path: string): boolean {
  return path === '/super-admin' || path.startsWith('/super-admin/');
}

function parseJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const normalized = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const payload = atob(padded);
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (isPublicRoute(pathname)) {
    return NextResponse.next();
  }

  const token = req.cookies.get('auth_token')?.value;
  if (!token) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('from', `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  const payload = parseJwtPayload(token);
  const role = typeof payload?.role === 'string' ? payload.role : '';

  // Super Admin routes: only super_admin
  if (isSuperAdminRoute(pathname)) {
    if (role !== 'super_admin') {
      return NextResponse.redirect(new URL('/403', req.url));
    }
  }

  // Admin routes: admin or super_admin
  if (isAdminRoute(pathname)) {
    if (role !== 'admin' && role !== 'super_admin') {
      return NextResponse.redirect(new URL('/403', req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)'],
};
