import React from 'react';
import { Link, LinkProps } from 'react-router-dom';

const prefetchedRoutes = new Set<string>();

function prefetchRoute(path: string) {
  if (prefetchedRoutes.has(path)) return;
  prefetchedRoutes.add(path);

  const routeMap: Record<string, () => Promise<unknown>> = {
    '/collections': () => import('../../pages/CollectionsPage'),
    '/portfolio': () => import('../../pages/PortfolioPage'),
    '/appointments': () => import('../../pages/AppointmentsPage'),
    '/contact': () => import('../../pages/ContactPage'),
    '/about': () => import('../../pages/AboutPage'),
    '/fabrics': () => import('../../pages/FabricsPage'),
    '/journal': () => import('../../pages/BlogPage'),
    '/cart': () => import('../../pages/CartPage'),
    '/measurements': () => import('../../pages/MeasurementsPage'),
    '/track-order': () => import('../../pages/OrderTrackerPage'),
    '/measurement-guide': () => import('../../pages/MeasurementGuidePage'),
  };

  const loader = routeMap[path];
  if (loader) {
    loader().catch(() => {});
  }
}

interface PrefetchLinkProps extends LinkProps {
  to: string;
  children: React.ReactNode;
}

export function PrefetchLink({ to, children, onMouseEnter, ...props }: PrefetchLinkProps) {
  const handleMouseEnter = (e: React.MouseEvent<HTMLAnchorElement>) => {
    prefetchRoute(to);
    onMouseEnter?.(e);
  };

  return (
    <Link to={to} onMouseEnter={handleMouseEnter} {...props}>
      {children}
    </Link>
  );
}
