"use client";
import React, { useState } from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';

export default function FAQs() {
    const faqs = [
        { q: "AI Mock Test kaise kaam karta hai?", a: "Humara backend engine aapke har answer ko track karta hai. Agar aap kisi specific topic (jaise Java Collections) mein lagataar galat answers dete hain, toh AI automatically us particular topic ke aur questions push karta hai jab tak aapka concept clear nahi ho jata." },
        { q: "Kya course kharidne ke baad payment EMI mein de sakte hain?", a: "Filhal hum 100% upfront payment support karte hain (UPI/Cards), taaki course module instant unlock ho sake." },
        { q: "Live Classes aur pre-recorded dono hote hain kya?", a: "Haan. Humare premium batches mein pehle live classes hoti hain uske turant baad recordings dashboard mein upload ki jati hain for future reference." },
        { q: "Mujhe source code kaha se milega?", a: "Har tutorial / project based video ke niche ek 'Assignment' ya 'Source Code' ka PDF button hoga. GitHub links bhi Community tab me share hote hain." }
    ];

    const [openIdx, setOpenIdx] = useState<number | null>(0);

    return (
        <div className="min-h-screen bg-slate-950 text-slate-300 py-20 font-sans antialiased">
            <div className="container mx-auto px-4 max-w-4xl">
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-indigo-500/10 rounded-xl">
                        <HelpCircle className="w-8 h-8 text-indigo-400" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">Frequently Asked Questions</h1>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 shadow-xl backdrop-blur-sm rounded-[2rem] p-8 md:p-12 mb-10 text-left">
                    <p className="text-lg text-slate-400 mb-8 border-b border-slate-800 pb-8">Platform se jude common sawaal aur unke jawaab.</p>

                    <div className="space-y-4">
                        {faqs.map((faq, idx) => (
                            <div key={idx} className="border-b border-slate-800 pb-2">
                                <button
                                    onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                                    className="flex w-full items-center justify-between py-4 text-left font-bold text-white hover:text-indigo-400 transition-colors"
                                >
                                    <span className="text-lg">{faq.q}</span>
                                    <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${openIdx === idx ? "rotate-180 text-indigo-400" : "text-slate-500"}`} />
                                </button>
                                <div className={`overflow-hidden transition-all duration-500 ${openIdx === idx ? "max-h-40 opacity-100 mt-2" : "max-h-0 opacity-0"}`}>
                                    <p className="pb-4 text-slate-400 leading-relaxed">{faq.a}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-12 bg-indigo-500/10 rounded-2xl p-6 text-center border border-indigo-500/20">
                        <h4 className="text-white font-bold mb-2">Phir bhi doubt hai?</h4>
                        <p className="text-slate-400 text-sm mb-5">Humari support team ko directly contact karein.</p>
                        <a href="/contact" className="inline-block px-6 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-xl transition-colors">Contact Support</a>
                    </div>
                </div>
            </div>
        </div>
    );
}
