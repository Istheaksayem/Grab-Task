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

  // Check if trying to access admin routes
  const isAdminRoute = pathname.startsWith('/admin');
  
  // If trying to access admin route
  if (isAdminRoute) {
    // Not authenticated - redirect to login
    if (!token) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
    
    // Authenticated but not admin - redirect to user home
    if (token.role !== 'admin') {
      return NextResponse.redirect(new URL('/home', request.url));
    }
    
    // Admin user - allow access
    return NextResponse.next();
  }

  // Protected user routes
  const protectedRoutes = ['/home', '/dashboard', '/user', '/grab', '/task', '/order', '/referral', '/service', '/vip-benefits', '/recharge', '/withdraw'];
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

  // If user is not authenticated and trying to access protected route
  if (isProtectedRoute && !token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If user is authenticated and trying to access login/register
  if (token && (pathname === '/login' || pathname === '/register')) {
    // Redirect based on role
    if (token.role === 'admin') {
      return NextResponse.redirect(new URL('/admin', request.url));
    } else {
      return NextResponse.redirect(new URL('/home', request.url));
    }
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
