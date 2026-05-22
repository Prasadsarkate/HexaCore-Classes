"use client";

import { useRouter, usePathname, useParams } from "next/navigation";
import Link from "next/link";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ResetPassword() {
  const navigate = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary via-primary/90 to-primary/80 p-4">
      <Card className="w-full max-w-md glass-card-dark border border-white/10 shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle>Reset Password</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="mb-4">Password reset is currently disabled in this version.</p>
          <Button onClick={() => navigate.push('/login')}>Back to Login</Button>
        </CardContent>
      </Card>
    </div>
  );
}
