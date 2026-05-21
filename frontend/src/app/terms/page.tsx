"use client";
import React from 'react';
import { Scale } from 'lucide-react';

export default function TermsAndConditions() {
    return (
        <div className="min-h-screen bg-slate-950 text-slate-300 py-20 font-sans antialiased">
            <div className="container mx-auto px-4 max-w-4xl">
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-amber-500/10 rounded-xl">
                        <Scale className="w-8 h-8 text-amber-400" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">Terms & Conditions</h1>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 shadow-xl backdrop-blur-sm rounded-[2rem] p-8 md:p-12 max-w-none">
                    <p className="text-lg text-slate-400 mb-8 border-b border-slate-800 pb-8">By accessing or using HexaCore Classes, you agree to be bound by these strict rules of conduct and service terms.</p>

                    <h3 className="text-xl font-bold text-white mb-4 mt-8">1. Platform Usage & Conduct</h3>
                    <p className="text-slate-400 mb-6 leading-relaxed">Users must maintain a professional environment. Any attempts to hack, exploit bugs, scrape data, inject malicious scripts, or disrupt the service functionality will result in immediate API blocking and permanent account termination.</p>

                    <h3 className="text-xl font-bold text-white mb-4 mt-8">2. Disclaimer (Educational Purpose Only)</h3>
                    <p className="text-slate-400 mb-6 leading-relaxed"><strong>This platform and its software architecture act as a Final Year educational project and demonstration.</strong> While realistic, the platform is primarily built for educational display. Any external videos, PDFs, or materials belong entirely to their respective original creators. HexaCore Classes claims zero ownership over third-party educational content embedded via public links.</p>

                    <h3 className="text-xl font-bold text-white mb-4 mt-8">3. Account Responsibilities</h3>
                    <p className="text-slate-400 mb-6 leading-relaxed">You are responsible for safeguarding the password that you use to access the service and for any activities or actions under your password. We encourage the use of strong passwords to ensure account security.</p>
                </div>
            </div>
        </div>
    );
}
