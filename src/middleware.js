import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Get the token from the request
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  // Define public routes that don't require authentication
  const publicRoutes = [
    '/login',
    '/register',
    '/api/auth/signin',
    '/api/auth/callback',
    '/api/auth/error',
  ];

  // Check if the current path is a public route
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));

  // Check if the current path is an API route or static file
  const isApiRoute = pathname.startsWith('/api');
  const isStaticFile = pathname.startsWith('/_next') || 
                       pathname.startsWith('/static') ||
                       pathname.includes('.');

  // Allow access to public routes, API routes, and static files
  if (isPublicRoute || isApiRoute || isStaticFile) {
    return NextResponse.next();
  }

  // Protected routes that require authentication
  const protectedRoutes = ['/home', '/dashboard', '/user', '/admin'];
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

  // If user is not authenticated and trying to access protected route
  if (isProtectedRoute && !token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If user is authenticated and trying to access login/register
  if (token && (pathname === '/login' || pathname === '/register')) {
    return NextResponse.redirect(new URL('/home', request.url));
  }

  // Allow access to all other routes
  return NextResponse.next();
}

// Configure which routes the middleware should run on
export const config = {
  matcher: [
  
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
