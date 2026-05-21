"use client";
import React from 'react';
import { Zap } from 'lucide-react';

export default function ShippingPolicy() {
    return (
        <div className="min-h-screen bg-slate-950 text-slate-300 py-20 font-sans antialiased">
            <div className="container mx-auto px-4 max-w-4xl">
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-purple-500/10 rounded-xl">
                        <Zap className="w-8 h-8 text-purple-400" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">Shipping & Delivery</h1>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 shadow-xl backdrop-blur-sm rounded-[2rem] p-8 md:p-12 max-w-none">
                    <p className="text-lg text-slate-400 mb-8 border-b border-slate-800 pb-8">Understanding the delivery mechanism for our digital educational products.</p>

                    <h3 className="text-xl font-bold text-white mb-4 mt-8">1. Instant Digital Access</h3>
                    <p className="text-slate-400 mb-6 leading-relaxed">HexaCore Classes is a 100% EdTech platform. We do not sell or ship physical products, books, or merchandise. <strong>All delivery is digital and immediate.</strong></p>

                    <h3 className="text-xl font-bold text-white mb-4 mt-8">2. Account Unlocking</h3>
                    <p className="text-slate-400 mb-6 leading-relaxed">Upon successful completion of a transaction for any premium Course, Notes, or Mock Test Series, the content is instantly unlocked in your student dashboard under the "My Learning" or "Library" section.</p>

                    <h3 className="text-xl font-bold text-white mb-4 mt-8">3. Potential Delays</h3>
                    <p className="text-slate-400 mb-6 leading-relaxed">In extremely rare cases, synchronization between the payment gateway and our servers might take a few minutes. If a course isn't unlocked within 15 minutes of payment deduction, please reach out to our emergency support line.</p>
                </div>
            </div>
        </div>
    );
}
