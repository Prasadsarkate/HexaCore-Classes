"use client";
import React from 'react';
import { RefreshCcw } from 'lucide-react';

export default function RefundPolicy() {
    return (
        <div className="min-h-screen bg-slate-950 text-slate-300 py-20 font-sans antialiased">
            <div className="container mx-auto px-4 max-w-4xl">
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-red-500/10 rounded-xl">
                        <RefreshCcw className="w-8 h-8 text-red-400" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">Refund & Cancellation</h1>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 shadow-xl backdrop-blur-sm rounded-[2rem] p-8 md:p-12 max-w-none">
                    <p className="text-lg text-slate-400 mb-8 border-b border-slate-800 pb-8">Our refund process is designed to be fair and transparent for all our digital courses and mock tests.</p>

                    <h3 className="text-xl font-bold text-white mb-4 mt-8">1. Digital Purchases & Access</h3>
                    <p className="text-slate-400 mb-6 leading-relaxed">Because our platform provides immediate digital access to courses, videos, and mock tests, standard refund policies for physical goods do not directly apply.</p>

                    <h3 className="text-xl font-bold text-white mb-4 mt-8">2. 7-Day Money Back Guarantee</h3>
                    <p className="text-slate-400 mb-6 leading-relaxed">If you are unsatisfied with a premium course, you can request a full refund within 7 days of purchase. However, the refund is ONLY valid if you have consumed <strong>less than 20%</strong> of the video content and have not downloaded any of the premium PDF cheat sheets.</p>

                    <h3 className="text-xl font-bold text-white mb-4 mt-8">3. Mock Test Series</h3>
                    <p className="text-slate-400 mb-6 leading-relaxed">Mock Tests are strictly non-refundable once any test in the series has been initiated or submitted by the user.</p>

                    <h3 className="text-xl font-bold text-white mb-4 mt-8">4. Cancellation Process</h3>
                    <p className="text-slate-400 mb-6 leading-relaxed">To initiate a cancellation and refund, please use the Support Form on our Contact page or email us directly at <strong>support@hexacoreclasses.in</strong>. Approved refunds will be processed to the original payment method within 5-7 business days.</p>
                </div>
            </div>
        </div>
    );
}
