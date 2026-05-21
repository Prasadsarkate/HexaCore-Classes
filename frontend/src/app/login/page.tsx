"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from 'react';
import Script from 'next/script';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { BookOpen, Loader2, Mail, KeyRound, Eye, EyeOff, Sparkles, GraduationCap, Shield, Zap, Users, Award } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Login() {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);

  const [resetStep, setResetStep] = useState(1);
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const { user, signIn, signUp, signInWithGoogle, verifyEmailOTP, requestPasswordReset, confirmPasswordReset } = useAuth();
  const navigate = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const from = searchParams.get('from') || '/';

  useEffect(() => {
    if (user) {
      navigate.replace(from);
    }
    
    const handleLoginFailed = (e: any) => {
      setIsLoading(false);
      toast({ 
        title: 'Authentication Failed', 
        description: e.detail || 'Could not sign in with Google. Please try again.', 
        variant: 'destructive' 
      });
    };

    window.addEventListener('auth:login_failed', handleLoginFailed);
    return () => window.removeEventListener('auth:login_failed', handleLoginFailed);
  }, [user, navigate, from, toast]);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) {
      toast({ title: 'Error', description: 'Please enter your email', variant: 'destructive' });
      return;
    }
    setIsResetting(true);
    const { error } = await requestPasswordReset(resetEmail);
    setIsResetting(false);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Code Sent', description: 'Check your email for the verification code.' });
      setResetStep(2);
    }
  };

  const handleConfirmReset = async () => {
    if (!resetOtp || !newPassword || newPassword.length < 6) {
      toast({ title: 'Error', description: 'Enter valid OTP and password (min 6 chars)', variant: 'destructive' });
      return;
    }
    setIsResetting(true);
    const { error } = await confirmPasswordReset(resetEmail, resetOtp, newPassword);
    setIsResetting(false);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Password reset successfully! You can now login.' });
      setIsResetDialogOpen(false);
      setResetStep(1);
      setResetEmail('');
      setResetOtp('');
      setNewPassword('');
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({ title: 'Error', description: 'Please enter both email and password', variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    const { error } = await signIn(email, password);
    setIsLoading(false);
    if (error) {
      toast({ title: 'Login Failed', description: error.message || 'Invalid email or password', variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Logged in successfully' });
      navigate.replace(from);
    }
  };

  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otp, setOtp] = useState('');

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !email || !password || !confirmPassword) {
      toast({ title: 'Error', description: 'Please fill in all fields', variant: 'destructive' });
      return;
    }
    if (password !== confirmPassword) {
      toast({ title: 'Error', description: 'Passwords do not match', variant: 'destructive' });
      return;
    }
    if (password.length < 6) {
      toast({ title: 'Error', description: 'Password must be at least 6 characters', variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    const { error } = await signUp(username, email, password);
    setIsLoading(false);
    if (error) {
      toast({ title: 'Registration Failed', description: error.message || 'Could not create account', variant: 'destructive' });
    } else {
      toast({ title: 'OTP Sent!', description: 'Please check your email for the verification code.' });
      setShowOtpInput(true);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      toast({ title: 'Error', description: 'Please enter a valid 6-digit OTP', variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    const { error } = await verifyEmailOTP(email, otp);
    setIsLoading(false);
    if (error) {
      toast({ title: 'Verification Failed', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Account verified and logged in!' });
      setShowOtpInput(false);
      navigate.replace(from);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    const { error } = await signInWithGoogle();
    setIsLoading(false);
    if (error) {
      toast({ title: 'Google Sign-In Failed', description: error.message, variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-slate-950 selection:bg-primary/20">
      <Script 
        src="https://accounts.google.com/gsi/client" 
        strategy="lazyOnload" 
      />
      {/* OTP Verification Dialog */}
      <Dialog open={showOtpInput} onOpenChange={setShowOtpInput}>
        <DialogContent className="sm:max-w-md rounded-[2.5rem] border border-slate-800 shadow-2xl shadow-primary/10 bg-slate-900/80 backdrop-blur-xl p-8">
          <VisuallyHidden>
            <DialogTitle>OTP Verification</DialogTitle>
          </VisuallyHidden>
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-3xl flex items-center justify-center mb-6 border border-primary/20">
            <KeyRound className="w-8 h-8 text-primary" strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-bold text-center text-white">Verify Your Account</h2>
          <p className="text-center text-slate-400 mb-8">
            Enter the 6-digit code sent to <span className="text-primary font-bold">{email}</span>
          </p>
          <div className="space-y-6">
            <Input
              type="text"
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
              className="text-center text-3xl h-16 tracking-[1rem] font-bold rounded-2xl bg-slate-950 border-slate-800 text-white focus:ring-primary focus:border-primary shadow-inner"
              maxLength={6}
            />
            <Button onClick={handleVerifyOTP} className="w-full h-14 rounded-2xl text-base font-bold shadow-lg shadow-primary/20" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : 'Verify & Log In'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Forgot Password Dialog */}
      <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-[2.5rem] border border-slate-800 shadow-2xl shadow-primary/10 bg-slate-900/80 backdrop-blur-xl p-8">
          <VisuallyHidden>
            <DialogTitle>Reset Password</DialogTitle>
          </VisuallyHidden>
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-3xl flex items-center justify-center mb-6 border border-primary/20">
            <KeyRound className="w-8 h-8 text-primary" strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-bold text-center text-white">Reset Password</h2>
          <p className="text-center text-slate-400 mb-8 max-w-[280px] mx-auto">
            {resetStep === 1
              ? "Enter your email address and we'll send you a verification code."
              : "Enter the code sent to your email and your new password."}
          </p>

          {resetStep === 1 ? (
            <form onSubmit={handleRequestReset} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="reset-email" className="font-bold text-slate-300 ml-1">Email Address</Label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors" size={18} strokeWidth={1.5} />
                  <Input
                    id="reset-email"
                    type="email"
                    placeholder="name@example.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    disabled={isResetting}
                    className="h-12 rounded-2xl pl-11 bg-slate-950 border-slate-800 text-white focus-visible:ring-primary focus-visible:border-primary"
                  />
                </div>
              </div>
              <Button type="submit" disabled={isResetting} className="w-full h-14 rounded-2xl text-base font-bold shadow-lg shadow-primary/20">
                {isResetting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : 'Send Code'}
              </Button>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="reset-otp" className="font-bold text-slate-300 ml-1">Verification Code</Label>
                <Input
                  id="reset-otp"
                  type="text"
                  placeholder="123456"
                  value={resetOtp}
                  onChange={(e) => setResetOtp(e.target.value)}
                  className="text-center h-12 rounded-2xl bg-slate-950 border-slate-800 text-white text-xl font-bold tracking-widest focus-visible:ring-primary"
                  maxLength={6}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reset-new-pass" className="font-bold text-slate-300 ml-1">New Password</Label>
                <Input
                  id="reset-new-pass"
                  type="password"
                  placeholder="Min 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="h-12 rounded-2xl bg-slate-950 border-slate-800 text-white focus-visible:ring-primary"
                />
              </div>
              <Button onClick={handleConfirmReset} disabled={isResetting} className="w-full h-14 rounded-2xl text-base font-bold shadow-lg shadow-primary/20">
                {isResetting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : 'Update Password'}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Left Side: Premium Branded Panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden bg-[linear-gradient(135deg,#0a0e1a_0%,#0f172a_40%,#0c1425_100%)]">
        {/* Animated grid background */}
        <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(rgba(255,255,255,.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.1)_1px,transparent_1px)] bg-[size:60px_60px]" />
        <div className="absolute top-0 left-1/2 w-[700px] h-[700px] bg-primary/15 rounded-full blur-[150px] -translate-x-1/2 -translate-y-1/2 pointer-events-none animate-pulse" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[130px] translate-x-1/3 translate-y-1/3 pointer-events-none" />
        <div className="absolute top-1/2 left-0 w-[300px] h-[300px] bg-violet-500/8 rounded-full blur-[100px] -translate-x-1/2 pointer-events-none" />

        <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} transition={{duration:0.5}} className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30 group-hover:scale-105 transition-transform duration-300 border border-primary/30">
              <BookOpen className="text-white w-6 h-6" strokeWidth={2.5} />
            </div>
            <span className="text-3xl font-black text-white tracking-tighter">HexaCore <span className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent italic">Classes</span></span>
          </Link>
        </motion.div>

        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.6,delay:0.15}} className="relative z-10 max-w-md space-y-8 mt-10">
          <div className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-md px-4 py-2 rounded-full border border-primary/20 text-sm font-bold text-primary">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Join 50,000+ ambitious learners</span>
          </div>

          <div className="space-y-5">
            <h2 className="text-4xl xl:text-[2.75rem] font-extrabold text-white leading-[1.1] tracking-tight">
              Unlock Your <span className="bg-gradient-to-r from-blue-400 via-primary to-violet-400 bg-clip-text text-transparent">Full Potential</span> with World-Class Education.
            </h2>
            <p className="text-slate-400 text-base font-medium leading-relaxed">
              Master the skills of tomorrow, today. Premium projects, live classes, internships, and curated notes — all in one place.
            </p>
          </div>

          {/* Feature badges */}
          <div className="grid grid-cols-2 gap-3">
            {[{icon: Zap, text: 'Industry Projects', color: 'text-amber-400 bg-amber-400/10 border-amber-400/20'},
              {icon: Users, text: 'Expert Mentors', color: 'text-blue-400 bg-blue-400/10 border-blue-400/20'},
              {icon: Award, text: 'Certificates', color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'},
              {icon: Shield, text: 'Lifetime Access', color: 'text-violet-400 bg-violet-400/10 border-violet-400/20'}].map((f, i) => (
              <motion.div key={f.text} initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}} transition={{delay:0.3+i*0.08}}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border backdrop-blur-sm ${f.color}`}>
                <f.icon size={15} />
                <span className="text-xs font-bold text-slate-300">{f.text}</span>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800/50">
            <div className="space-y-1"><div className="text-primary font-black text-3xl tracking-tighter">500+</div><div className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Modules</div></div>
            <div className="space-y-1"><div className="text-blue-400 font-black text-3xl tracking-tighter">24/7</div><div className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Support</div></div>
            <div className="space-y-1"><div className="text-emerald-400 font-black text-3xl tracking-tighter">95%</div><div className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Placement</div></div>
          </div>
        </motion.div>

        <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.6}} className="relative z-10 flex items-center gap-4 text-slate-500 mt-8">
          <div className="flex -space-x-3">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="w-9 h-9 rounded-full border-2 border-slate-900 bg-slate-800 overflow-hidden ring-2 ring-primary/20">
                <img src={`https://i.pravatar.cc/100?u=${i+10}`} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
          <p className="text-xs font-bold uppercase tracking-widest">Trusted by students worldwide</p>
        </motion.div>
      </div>

      {/* Right Side: Forms */}
      <div className="flex flex-col justify-center items-center p-6 sm:p-8 lg:p-12 xl:p-20 relative z-10 bg-slate-950">
        <div className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-[300px] h-[300px] bg-violet-500/5 rounded-full blur-[80px] pointer-events-none" />

        <motion.div initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{duration:0.5}} className="w-full max-w-[440px] space-y-8 relative z-10">
          {/* Mobile Logo */}
          <div className="lg:hidden flex justify-center mb-6">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="w-11 h-11 bg-gradient-to-br from-primary to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 border border-primary/30">
                <BookOpen className="text-white w-5.5 h-5.5" strokeWidth={2.5} />
              </div>
              <span className="text-2xl font-black text-white tracking-tighter">HexaCore <span className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent italic">Classes</span></span>
            </Link>
          </div>

          <div className="space-y-2 text-center lg:text-left">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">Welcome Back</h1>
            <p className="text-slate-400 font-medium text-sm">Enter your details to continue your learning journey.</p>
          </div>

          <Tabs defaultValue="signin" className="w-full space-y-6">
            <TabsList className="grid w-full grid-cols-2 h-13 bg-slate-900/80 border border-slate-800 p-1.5 rounded-2xl backdrop-blur-sm">
              <TabsTrigger value="signin" className="rounded-xl font-bold data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary/20 data-[state=active]:to-blue-500/10 data-[state=active]:border data-[state=active]:border-primary/20 data-[state=active]:text-white data-[state=active]:shadow-sm text-slate-400 transition-all">Sign In</TabsTrigger>
              <TabsTrigger value="signup" className="rounded-xl font-bold data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary/20 data-[state=active]:to-blue-500/10 data-[state=active]:border data-[state=active]:border-primary/20 data-[state=active]:text-white data-[state=active]:shadow-sm text-slate-400 transition-all">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="signin" className="mt-0 transition-opacity duration-500 animate-in fade-in">
              <form onSubmit={handleSignIn} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="signin-email" className="font-bold text-slate-300 ml-1">Email Address</Label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors" size={18} strokeWidth={1.5} />
                    <Input
                      id="signin-email"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
                      className="h-14 rounded-xl pl-12 bg-slate-900 border-slate-800 text-white placeholder-slate-600 focus-visible:ring-primary focus-visible:border-primary transition-all shadow-inner"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <Label htmlFor="signin-password" title="password" className="font-bold text-slate-300">Password</Label>
                    <button
                      type="button"
                      onClick={() => setIsResetDialogOpen(true)}
                      className="text-xs font-bold text-primary hover:text-primary/80 transition-colors"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative group">
                    <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors" size={18} strokeWidth={1.5} />
                    <Input
                      id="signin-password"
                      type={showSignInPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                      className="h-14 rounded-xl pl-12 pr-12 bg-slate-900 border-slate-800 text-white placeholder-slate-600 focus-visible:ring-primary focus-visible:border-primary transition-all shadow-inner"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignInPassword(!showSignInPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                    >
                      {showSignInPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <Button type="submit" className="w-full h-14 rounded-xl text-base font-bold bg-gradient-to-r from-primary to-blue-600 shadow-lg shadow-primary/25 hover:shadow-primary/40 active:scale-[0.98] transition-all border border-primary/20 hover:brightness-110" disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <><Shield size={16} className="mr-2" /> Log In Securely</>}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup" className="mt-0 transition-opacity duration-500 animate-in fade-in">
              <form onSubmit={handleSignUp} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="signup-username" className="font-bold text-slate-300 ml-1">Full Name</Label>
                  <div className="relative group">
                    <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors" size={18} strokeWidth={1.5} />
                    <Input
                      id="signup-username"
                      type="text"
                      placeholder="John Doe"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      disabled={isLoading}
                      className="h-14 rounded-xl pl-12 bg-slate-900 border-slate-800 text-white placeholder-slate-600 focus-visible:ring-primary focus-visible:border-primary transition-all shadow-inner"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email" className="font-bold text-slate-300 ml-1">Email Address</Label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors" size={18} strokeWidth={1.5} />
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
                      className="h-14 rounded-xl pl-12 bg-slate-900 border-slate-800 text-white placeholder-slate-600 focus-visible:ring-primary focus-visible:border-primary transition-all shadow-inner"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-password" title="password" className="font-bold text-slate-300 ml-1">Password</Label>
                    <div className="relative group">
                      <Input
                        id="signup-password"
                        type={showSignUpPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={isLoading}
                        className="h-14 rounded-xl pl-4 bg-slate-900 border-slate-800 text-white placeholder-slate-600 focus-visible:ring-primary focus-visible:border-primary transition-all shadow-inner"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-confirm" className="font-bold text-slate-300 ml-1">Confirm</Label>
                    <Input
                      id="signup-confirm"
                      type={showSignUpPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={isLoading}
                      className="h-14 rounded-xl pl-4 bg-slate-900 border-slate-800 text-white placeholder-slate-600 focus-visible:ring-primary focus-visible:border-primary transition-all shadow-inner"
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full h-14 rounded-xl text-base font-bold bg-gradient-to-r from-primary to-blue-600 shadow-lg shadow-primary/25 hover:shadow-primary/40 active:scale-[0.98] transition-all border border-primary/20 hover:brightness-110" disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <><Sparkles size={16} className="mr-2" /> Create Account</>}
                </Button>
              </form>
            </TabsContent>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase font-extrabold tracking-widest">
                <span className="bg-slate-950 px-4 text-slate-500">Or continue with</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full h-14 rounded-xl bg-slate-900/80 backdrop-blur-sm border-slate-700/50 font-bold text-white hover:bg-slate-800 hover:border-slate-600 active:scale-[0.98] transition-all group"
            >
              <svg className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Continue with Google
            </Button>
          </Tabs>

          <p className="text-center text-xs text-slate-500 font-medium">
            By continuing, you agree to our{' '}
            <Link href="/terms" className="text-primary hover:text-primary/80 font-bold transition-colors">Terms of Service</Link> and{' '}
            <Link href="/privacy" className="text-primary hover:text-primary/80 font-bold transition-colors">Privacy Policy</Link>.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
