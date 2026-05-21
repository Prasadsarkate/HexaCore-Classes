"use client";

import { Award, CheckCircle, Video, FileText, Smartphone, ShieldCheck } from 'lucide-react';
import PageMeta from '@/components/common/PageMeta';

export default function AboutCertificatesPage() {
    return (
        <div className="min-h-screen bg-slate-50/50 py-16 px-4">
            <PageMeta 
                title="About Certificates | HexaCore Classes"
                description="Learn about our certification criteria, legality, and how to claim your course certificates safely."
                keywords="about certificate, course certification criteria, mock test certificate"
            />

            <div className="max-w-3xl mx-auto space-y-12">
                <div className="text-center space-y-4">
                    <div className="inline-flex p-3 bg-violet-50 rounded-2xl text-violet-600">
                        <Award size={32} />
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Everything about Certification</h1>
                    <p className="text-slate-500 font-medium max-w-xl mx-auto">We provide premium certifications to reward your skill mastery. Here is how our standards operate framing flawlessly.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/50 space-y-4 text-center">
                        <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
                            <Video size={24} />
                        </div>
                        <h3 className="font-extrabold text-slate-800">100% Video Track</h3>
                        <p className="text-xs text-slate-500 font-medium">Complete watching all modular videos thoroughly connected through playlist streams.</p>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/50 space-y-4 text-center">
                        <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto">
                            <FileText size={24} />
                        </div>
                        <h3 className="font-extrabold text-slate-800">Mock Test Assessment</h3>
                        <p className="text-xs text-slate-500 font-medium">Users must score above **50%** in the ultimate final exams mock tests criteria.</p>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/50 space-y-4 text-center">
                        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto">
                            <ShieldCheck size={24} />
                        </div>
                        <h3 className="font-extrabold text-slate-800">Unique Verification</h3>
                        <p className="text-xs text-slate-500 font-medium">Every claim issues a unique standard QR code link and serial sequence verification stamp.</p>
                    </div>
                </div>

                <div className="bg-white rounded-[2.5rem] p-8 md:p-10 border border-slate-100 shadow-xl space-y-6">
                    <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                        <CheckCircle className="text-primary" size={24} />
                        Legality & Quality Assurance Policy
                    </h2>
                    <div className="space-y-4 text-slate-600 text-sm leading-relaxed font-medium">
                        <p>
                            We generate certifications summarizing your watch completions and quiz performances on free curated contents streams across platforms like YouTube securely formatted.
                        </p>
                        <p>
                            To maintain legal balance and absolute non-plagiarism criteria:
                        </p>
                        <ul className="list-disc list-inside space-y-2 pl-4 text-slate-700">
                            <li>Certificates simply validate **Your Learning Effort** index.</li>
                            <li>A strictly **high 50% cutoff** threshold ensures certificate value integrity.</li>
                            <li>Generated stamps are backed by HexaCore databases directly verifying claimed IDs.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
