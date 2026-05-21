"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Phone, Mail, Send, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { useSearchParams } from 'next/navigation';

function ContactForm() {
    const searchParams = useSearchParams();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });

    useEffect(() => {
        const subject = searchParams.get('subject');
        if (subject) {
            setFormData(prev => ({ ...prev, subject }));
        }
    }, [searchParams]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        // Simulate API call
        setTimeout(() => {
            setIsSubmitting(false);
            toast.success("Message sent successfully! Hum jaldi aapse sampark karenge.");
            setFormData({ name: '', email: '', subject: '', message: '' });
        }, 1000);
    };

    return (
        <Card className="bg-slate-900/50 border-slate-800 shadow-2xl backdrop-blur-sm rounded-[2.5rem] overflow-hidden h-full">
            <CardContent className="p-10">
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-blue-500/10 rounded-xl">
                        <MessageSquare className="w-6 h-6 text-blue-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">Send a Message</h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Name</label>
                            <Input
                                required
                                placeholder="John Doe"
                                className="bg-slate-950/50 border-slate-800 text-white rounded-xl py-6"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Email Address</label>
                            <Input
                                required
                                type="email"
                                placeholder="john@example.com"
                                className="bg-slate-950/50 border-slate-800 text-white rounded-xl py-6"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Subject</label>
                        <Input
                            required
                            placeholder="How can we help?"
                            className="bg-slate-950/50 border-slate-800 text-white rounded-xl py-6"
                            value={formData.subject}
                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Message</label>
                        <Textarea
                            required
                            placeholder="Write your message here..."
                            className="bg-slate-950/50 border-slate-800 text-white rounded-xl min-h-[160px] resize-none"
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        />
                    </div>
                    <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto px-8 py-6 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold gap-2 text-lg">
                        {isSubmitting ? 'Sending...' : 'Send Message'} <Send className="w-5 h-5" />
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}

export default function ContactPage() {

    return (
        <div className="min-h-screen bg-slate-950 text-slate-300 py-20 font-sans antialiased">
            {/* Header */}
            <div className="container mx-auto px-4 max-w-5xl text-center mb-16 relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-blue-600/20 rounded-full blur-[100px] pointer-events-none"></div>
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-6 drop-shadow-lg relative z-10">
                    Get in <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-primary">Touch</span>
                </h1>
                <p className="text-lg text-slate-400 max-w-2xl mx-auto relative z-10">
                    Questions about courses? Found a bug? Just want to say hi? We're here to help you out.
                </p>
            </div>

            <div className="container mx-auto px-4 max-w-6xl">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

                    {/* Contact Information Cards */}
                    <div className="lg:col-span-5 space-y-6">
                        <Card className="bg-slate-900/50 border-slate-800 shadow-xl backdrop-blur-sm rounded-[2rem] overflow-hidden">
                            <CardContent className="p-8 flex items-start gap-6">
                                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                    <MapPin className="w-7 h-7" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-2">Office Headquarters</h3>
                                    <p className="text-slate-400 leading-relaxed">
                                        Pune, Maharashtra, India
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-slate-900/50 border-slate-800 shadow-xl backdrop-blur-sm rounded-[2rem] overflow-hidden">
                            <CardContent className="p-8 flex items-start gap-6">
                                <div className="w-14 h-14 rounded-2xl bg-pink-500/10 text-pink-500 flex items-center justify-center shrink-0">
                                    <Mail className="w-7 h-7" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-2">Email Support</h3>
                                    <p className="text-slate-400 leading-relaxed">
                                        support@hexacoreclasses.in<br />help@hexacoreclasses.in
                                    </p>
                                    <p className="text-sm text-slate-500 mt-2">Expect a reply within 24 hours.</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Support Form */}
                    <div className="lg:col-span-7">
                        <Suspense fallback={
                            <Card className="bg-slate-900/50 border-slate-800 shadow-2xl backdrop-blur-sm rounded-[2.5rem] overflow-hidden h-full">
                                <CardContent className="p-10 flex items-center justify-center">
                                    <p className="text-slate-400">Loading form...</p>
                                </CardContent>
                            </Card>
                        }>
                            <ContactForm />
                        </Suspense>
                    </div>

                </div>
            </div>
        </div>
    );
}
