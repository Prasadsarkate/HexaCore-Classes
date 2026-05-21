"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function ForbiddenPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <p className="text-sm font-semibold tracking-wider text-primary uppercase">403</p>
        <h1 className="text-3xl font-bold text-slate-900">Access denied</h1>
        <p className="text-slate-600">
          You do not have permission to open this page.
        </p>
        <Button asChild>
          <Link href="/">Go to Home</Link>
        </Button>
      </div>
    </div>
  );
}
