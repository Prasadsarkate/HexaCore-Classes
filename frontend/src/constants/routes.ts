
export const PUBLIC_ROUTES = [
    '/',
    '/login',
    '/search',
    '/verify',
    '/certificate',
    '/about-certificates',
    '/playlist/*',
    '/library',
    '/articles',
    '/articles/*',
    '/courses',
    '/courses/*',
    '/internships',
    '/internships/*',
    '/community',
    '/pdf/*',
    '/video/*',
    '/leaderboard',
    '/leaderboard/*',
    '/live',
    '/live/*',
    '/practice/*',
    '/practice',
    '/credits',
    '/about',
    '/legal',
    '/terms',
    '/privacy',
    '/shipping',
    '/refunds',
    '/contact',
    '/403',
    '/404',
    '/reset-password',
];

export const ROUTE_ROLE_RULES = [
    { prefix: '/super-admin', allowedRoles: ['super_admin'] },
    { prefix: '/ops-admin', allowedRoles: ['super_admin'] },
    { prefix: '/admin', allowedRoles: ['admin', 'super_admin'] },
    { prefix: '/dashboard', allowedRoles: ['user', 'admin', 'ops_admin', 'super_admin'] },
];

export function matchRoute(path: string, pattern: string): boolean {
    // Normalize both by removing trailing slashes and converting to lowercase for comparison
    const normalizedPath = path.toLowerCase().replace(/\/$/, '') || '/';
    const normalizedPattern = pattern.toLowerCase().replace(/\/$/, '') || '/';

    if (normalizedPattern.includes('*')) {
        const regex = new RegExp(`^${normalizedPattern.replace(/\*/g, '.*')}$`);
        return regex.test(normalizedPath);
    }
    return normalizedPath === normalizedPattern;
}

export function isPublicRoute(path: string): boolean {
    return PUBLIC_ROUTES.some((pattern) => matchRoute(path, pattern));
}
