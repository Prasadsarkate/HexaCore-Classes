"use client";
import { useRouter, usePathname, useParams } from "next/navigation";
import Link from "next/link";
import { useEffect } from 'react';
import { Observer } from 'tailwindcss-intersect';

const IntersectObserver = () => {
  const location = usePathname();

  useEffect(() => {
    // When the location changes, we need to restart the observer
    // to pick up new elements on the page.
    // We use a small timeout to ensure the DOM has updated.
    const timer = setTimeout(() => {
        Observer.restart();
    }, 100);

    return () => clearTimeout(timer);
  }, [location]);

  return null;
};

export default IntersectObserver;
