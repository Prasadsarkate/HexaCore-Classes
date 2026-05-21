"use client";

import React from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from '@/contexts/AuthContext';
import { RouteGuard } from '@/components/common/RouteGuard';
import { Toaster } from '@/components/ui/toaster';

const GOOGLE_CLIENT_ID = "13190575168-2riotu11ckf2mkrv256l69vq19jm7ukm.apps.googleusercontent.com";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <HelmetProvider>
        <AuthProvider>
          <RouteGuard>
            {children}
            <Toaster />
          </RouteGuard>
        </AuthProvider>
      </HelmetProvider>
    </GoogleOAuthProvider>
  );
}
