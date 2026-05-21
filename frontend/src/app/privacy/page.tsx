"use client";
import React from 'react';
import { Shield } from 'lucide-react';

export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-slate-950 text-slate-300 py-20 font-sans antialiased">
            <div className="container mx-auto px-4 max-w-4xl">
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-blue-500/10 rounded-xl">
                        <Shield className="w-8 h-8 text-blue-400" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">Privacy Policy</h1>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 shadow-xl backdrop-blur-sm rounded-[2rem] p-8 md:p-12 max-w-none">
                    <p className="text-lg text-slate-400 mb-8 border-b border-slate-800 pb-8">We value your privacy. This policy explains how your personal data is collected, used, and secured at HexaCore Classes.</p>

                    <h3 className="text-xl font-bold text-white mb-4 mt-8">1. Information We Collect</h3>
                    <p className="text-slate-400 mb-6 leading-relaxed">When you register, we collect basic information including your <strong>Name, Email Address, and Phone Number</strong>. For students, we also track your learning progress, quiz scores, and course completion metrics securely within our database.</p>

                    <h3 className="text-xl font-bold text-white mb-4 mt-8">2. How We Use Your Data</h3>
                    <p className="text-slate-400 mb-6 leading-relaxed">Your data is strictly used to provide a personalized educational experience. This includes:</p>
                    <ul className="list-disc pl-6 text-slate-400 mb-6 space-y-2 leading-relaxed">
                        <li>Tracking your course progress and issuing certificates of completion.</li>
                        <li>Sending important transactional updates (e.g., password resets).</li>
                        <li>Recommending new courses, mock tests, or features that match your interests.</li>
                    </ul>

                    <h3 className="text-xl font-bold text-white mb-4 mt-8">3. Data Sharing</h3>
                    <p className="text-slate-400 mb-6 leading-relaxed"><strong>We do NOT sell, rent, or trade your personal data to third parties.</strong> Data is only shared with trusted service providers (like payment gateways) strictly necessary to operate the platform securely.</p>

                    <h3 className="text-xl font-bold text-white mb-4 mt-8">4. Security Measures</h3>
                    <p className="text-slate-400 mb-6 leading-relaxed">We employ industry-standard encryption protocols (including BCrypt for passwords and secure JWT sessions) to protect your personal information against unauthorized access, alteration, or destruction.</p>
                </div>
            </div>
        </div>
    );
}
