import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export default function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Public paths that don't require authentication
  const publicPaths = [
    '/',
    '/login',
    '/register',
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/logout',
  ];

  // Profile viewing paths (e.g., /username)
  const isProfileView = path.match(/^\/[a-zA-Z0-9_-]+$/) && !publicPaths.includes(path);

  // Check if path requires authentication
  const isProtectedPath = path.startsWith('/dashboard') ||
                          path.startsWith('/admin') ||
                          path.startsWith('/api/links') ||
                          path.startsWith('/api/user');

  if (!isProtectedPath) {
    return NextResponse.next();
  }

  const token = request.cookies.get('token')?.value;

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Token verification will be done in the API routes
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
};