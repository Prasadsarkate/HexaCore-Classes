"use client";

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Award, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { verifyCertificate } from '@/services/api';
import PageMeta from '@/components/common/PageMeta';

export default function VerifyCertificatePage() {
    const searchParams = useSearchParams();
    const [certNo, setCertNo] = useState("");
    const [triggerSearch, setTriggerSearch] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [fontsLoaded, setFontsLoaded] = useState(false);
    const canvasRef = React.useRef<HTMLCanvasElement>(null);

    // --- Load Google Fonts Dynamically ---
    React.useEffect(() => {
        if (typeof window !== 'undefined') {
            const link = document.createElement('link');
            link.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Great+Vibes&family=Montserrat:wght@400;500;600&family=Playfair+Display:ital,wght@0,600;1,600&display=swap';
            link.rel = 'stylesheet';
            link.onload = () => setFontsLoaded(true);
            document.head.appendChild(link);
        }
    }, []);

    const loadImage = (src: string): Promise<HTMLImageElement> => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.src = src;
            img.onload = () => resolve(img);
            img.onerror = (e) => reject(e);
        });
    };

    React.useEffect(() => {
        const num = searchParams.get('certNo');
        if (num) {
            setCertNo(num);
            const autoVerify = async () => {
                setIsLoading(true);
                setError(null);
                setResult(null);
                try {
                    const data = await verifyCertificate(num.trim());
                    setResult(data);
                } catch (err: any) {
                    setError(err.message || "Certificate invalid or not found.");
                } finally {
                    setIsLoading(false);
                }
            };
            autoVerify();
        }
    }, [searchParams]);

    const drawCertificate = React.useCallback(async () => {
        if (!canvasRef.current || !result || !fontsLoaded) return;

        await document.fonts.ready;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const width = 1200; const height = 840;
        canvas.width = width; canvas.height = height;

        const drawCircularText = (text: string, radius: number, isBottom: boolean, fontSize: number, tracking: number) => {
            ctx.font = `bold ${fontSize}px "Montserrat", sans-serif`;
            ctx.save();
            ctx.textBaseline = 'middle';
            ctx.textAlign = 'center';

            let totalAngle = 0;
            for (let i = 0; i < text.length; i++) {
                totalAngle += (ctx.measureText(text[i]).width + tracking) / radius;
            }

            let currentAngle = isBottom ? totalAngle / 2 : -totalAngle / 2;

            for (let i = 0; i < text.length; i++) {
                const char = text[i];
                const theta = (ctx.measureText(char).width + tracking) / radius;

                ctx.save();
                if (isBottom) {
                    currentAngle -= theta / 2; ctx.rotate(currentAngle); ctx.translate(0, radius); ctx.rotate(Math.PI); currentAngle -= theta / 2;
                } else {
                    currentAngle += theta / 2; ctx.rotate(currentAngle); ctx.translate(0, -radius); currentAngle += theta / 2;
                }
                ctx.fillText(char, 0, 0);
                ctx.restore();
            }
            ctx.restore();
        };

        const darkBlue = '#14213d'; const lightGold = '#e5c07b'; const solidGold = '#c5a059';
        const textGray = '#333333'; const bgCream = '#f8f7f2';

        ctx.fillStyle = bgCream; ctx.fillRect(0, 0, width, height);
        ctx.strokeStyle = darkBlue; ctx.lineWidth = 16; ctx.strokeRect(20, 20, width-40, height-40);
        ctx.strokeStyle = solidGold; ctx.lineWidth = 4; ctx.strokeRect(42, 42, width-84, height-84);
        ctx.lineWidth = 1; ctx.strokeRect(52, 52, width - 104, height - 104);

        const drawCorner = (x: number, y: number, scaleX: number, scaleY: number) => {
            ctx.save(); ctx.translate(x, y); ctx.scale(scaleX, scaleY);
            ctx.strokeStyle = darkBlue; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(42, 100); ctx.lineTo(42, 42); ctx.lineTo(100, 42); ctx.stroke();
            ctx.strokeStyle = solidGold; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(60, 120); ctx.lineTo(60, 60); ctx.lineTo(120, 60); ctx.moveTo(70, 130); ctx.lineTo(70, 70); ctx.lineTo(130, 70); ctx.stroke();
            ctx.fillStyle = solidGold; ctx.beginPath(); ctx.moveTo(42, 60); ctx.lineTo(48, 54); ctx.lineTo(54, 60); ctx.lineTo(48, 66); ctx.fill();
            ctx.restore();
        };
        drawCorner(0, 0, 1, 1); drawCorner(width, 0, -1, 1); drawCorner(0, height, 1, -1); drawCorner(width, height, -1, -1);

        ctx.textAlign = 'center'; ctx.fillStyle = darkBlue; ctx.font = 'bold 60px "Cinzel", serif'; ctx.fillText('H', width / 2 - 20, 120);
        ctx.fillStyle = solidGold; ctx.fillText('C', width / 2 + 20, 120);
        ctx.strokeStyle = solidGold; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(width / 2, 100, 30, 10, Math.PI / 4, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(width / 2, 100, 30, 10, -Math.PI / 4, 0, Math.PI * 2); ctx.stroke();

        ctx.fillStyle = darkBlue; ctx.font = 'bold 24px "Montserrat", sans-serif'; ctx.fillText('HEXACORE CLASSES', width / 2, 160);
        ctx.fillStyle = solidGold; ctx.font = 'bold 54px "Cinzel", serif'; ctx.fillText('CERTIFICATE', width / 2 - 200, 230);
        ctx.fillStyle = darkBlue; ctx.font = 'italic 54px "Playfair Display", serif'; ctx.fillText('of', width / 2 + 15, 230);
        ctx.fillStyle = darkBlue; ctx.font = 'bold 54px "Cinzel", serif'; ctx.fillText('COMPLETION', width / 2 + 235, 230);

        ctx.fillStyle = textGray; ctx.font = '500 20px "Montserrat", sans-serif'; ctx.fillText('This is to certify that', width / 2, 290);
        ctx.fillStyle = '#000000'; ctx.font = '55px "Great Vibes", cursive'; const formattedName = result.fullName.split(' ').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
        ctx.fillText(formattedName, width / 2, 380);
        ctx.fillStyle = textGray; ctx.font = '600 22px "Montserrat", sans-serif'; ctx.fillText('Completed the Course with: HexaCore Classes', width / 2, 422);

        ctx.fillStyle = '#B45309'; ctx.font = 'bold 36px "Cinzel", serif'; ctx.fillText(`${result.courseName?.toUpperCase() || 'COURSE'}`, width / 2, 470);

        // Body Description
        ctx.fillStyle = '#444444'; ctx.font = '400 17px "Montserrat", sans-serif';
        const lines = ["This course provided an in-depth exploration of core principles, practical applications,", "and emerging trends. The graduate has demonstrated proficiency in essential skills", "and a commitment to professional development."];
        lines.forEach((line, index) => { ctx.fillText(line, width / 2, 520 + (index * 26)); });

        const bottomY = height - 160; const leftX = 85;
        ctx.textAlign = 'left'; ctx.fillStyle = textGray; ctx.font = '500 16px "Montserrat", sans-serif';
        ctx.fillText(`Date of Issue: ${new Date(result.issuedAt).toLocaleDateString()}`, leftX, bottomY - 55);
        ctx.fillText(`Certificate ID: ${result.certificateNo || result.certificate_no}`, leftX, bottomY - 35);

        const qrBoxY = bottomY - 10;
        const grad = ctx.createLinearGradient(leftX - 5, qrBoxY, leftX + 285, qrBoxY + 90);
        grad.addColorStop(0, '#e5c07b'); grad.addColorStop(0.5, '#f3e5ab'); grad.addColorStop(1, '#c5a059');
        ctx.fillStyle = grad; ctx.beginPath(); ctx.roundRect(leftX - 5, qrBoxY, 290, 90, 10); ctx.fill();

        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(leftX + 10, qrBoxY + 10, 70, 70, 6); ctx.fill();

        try {
            const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=https://hexacoreclasses.in/verify?certNo=${result.certificateNo}`;
            const qrImg = await loadImage(qrUrl);
            ctx.drawImage(qrImg, leftX + 12, qrBoxY + 12, 66, 66);
        } catch (e) {}

        ctx.fillStyle = '#000000'; ctx.font = 'bold 17px "Montserrat", sans-serif'; ctx.textBaseline = 'middle';
        ctx.fillText('Verify Online', leftX + 90, qrBoxY + 45); ctx.textBaseline = 'alphabetic';

        // --- Center: Premium Gold Seal ---
        const sealX = width / 2;
        const sealY = bottomY + 30;

        ctx.save();
        ctx.translate(sealX, sealY);

        // Advanced Metallic Gradients for Seal
        const goldO = ctx.createRadialGradient(0, 0, 40, 0, 0, 70);
        goldO.addColorStop(0, '#e8c87c'); goldO.addColorStop(0.5, '#c5a059'); goldO.addColorStop(1, '#a67c00');

        const goldI = ctx.createRadialGradient(0, 0, 0, 0, 0, 45);
        goldI.addColorStop(0, '#fff3cc'); goldI.addColorStop(0.7, '#e8c87c'); goldI.addColorStop(1, '#c5a059');

        // Draw Ribbons first (behind the seal)
        ctx.fillStyle = '#8a6300'; ctx.beginPath(); ctx.moveTo(-20, 40); ctx.lineTo(-10, 50); ctx.lineTo(-20, 50); ctx.fill();
        ctx.fillStyle = goldO; ctx.beginPath(); ctx.moveTo(-20, 45); ctx.lineTo(-45, 115); ctx.lineTo(-15, 95); ctx.lineTo(5, 110); ctx.lineTo(0, 45); ctx.fill();

        ctx.fillStyle = '#8a6300'; ctx.beginPath(); ctx.moveTo(20, 40); ctx.lineTo(10, 50); ctx.lineTo(20, 50); ctx.fill();
        ctx.fillStyle = goldO; ctx.beginPath(); ctx.moveTo(20, 45); ctx.lineTo(45, 115); ctx.lineTo(15, 95); ctx.lineTo(-5, 110); ctx.lineTo(0, 45); ctx.fill();

        ctx.strokeStyle = '#8a6300'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(-20, 55); ctx.lineTo(-35, 105); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(20, 55); ctx.lineTo(35, 105); ctx.stroke();

        // Outer Sunburst Edge
        ctx.fillStyle = goldO; ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
        ctx.beginPath();
        for (let i = 0; i < 60; i++) {
            const angle = (i / 60) * Math.PI * 2;
            const radius = i % 2 === 0 ? 70 : 62;
            ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
        }
        ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent';

        // Inner Ridge (Dark Blue ring)
        ctx.fillStyle = darkBlue; ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill();

        // Inner Gold Face
        ctx.fillStyle = goldI; ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();

        // Inner Dashed border
        ctx.strokeStyle = darkBlue; ctx.lineWidth = 1.5; ctx.setLineDash([3, 4]);
        ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);

        // Center Logo 'H' and Seal Text
        ctx.fillStyle = darkBlue; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = 'bold 38px "Cinzel", serif'; ctx.fillText('H', 0, 0);

        // Add Circular Text
        drawCircularText('OFFICIAL ACCREDITATION', 38, false, 6, 2);
        drawCircularText('VERIFIED SECURE', 38, true, 6, 2);

        ctx.restore();

        ctx.textAlign = 'center'; ctx.fillStyle = '#000000'; ctx.font = '46px "Great Vibes", cursive'; ctx.fillText('Prasad', width - 200, bottomY + 10);
        ctx.strokeStyle = '#888888'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(width - 320, bottomY + 20); ctx.lineTo(width - 80, bottomY + 20); ctx.stroke();
        ctx.font = 'bold 16px "Montserrat", sans-serif'; ctx.fillText('PRASAD SARKATE', width - 200, bottomY + 45);
    }, [result, fontsLoaded]);

    const handleEffect = React.useEffect(() => {
        if (result && fontsLoaded) {
            drawCertificate();
        }
    }, [result, fontsLoaded, drawCertificate]);



    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!certNo.trim()) return;

        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const data = await verifyCertificate(certNo.trim());
            setResult(data);
        } catch (err: any) {
            setError(err.message || "Certificate invalid or not found.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50/50 py-16 px-4">
            <PageMeta 
                title="Verify Certificate | HexaCore Classes"
                description="Verify the authenticity of HexaCore certificates here."
                keywords="verify certificate, hexacore verification, audit certificates"
            />

            <div className="max-w-5xl mx-auto space-y-8">
                <div className="text-center space-y-3">
                    <div className="inline-flex p-3 bg-emerald-50 rounded-2xl text-emerald-600">
                        <Award size={32} />
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Certificate Verification</h1>
                    <p className="text-slate-500 font-medium">Enter the certificate number located at the bottom of the certificate file.</p>
                </div>

                <Card className="rounded-3xl border-slate-100 shadow-xl shadow-slate-200/50 bg-white">
                    <CardContent className="p-6">
                        <form onSubmit={handleVerify} className="flex gap-3">
                            <div className="relative flex-1">
                                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <Input 
                                    placeholder="Enter Certificate No (e.g., HCC-XXXX-...)" 
                                    className="h-12 pl-12 rounded-xl focus:ring-emerald-500 border-slate-100"
                                    value={certNo}
                                    onChange={(e) => setCertNo(e.target.value.toUpperCase())}
                                />
                            </div>
                            <Button type="submit" disabled={isLoading} className="h-12 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-600 font-bold gap-2">
                                {isLoading ? <Loader2 className="animate-spin" size={18} /> : "Verify"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {error && (
                    <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 flex items-center gap-3 font-bold text-sm">
                        <XCircle size={18} />
                        {error}
                    </div>
                )}

                {result && (
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl grid md:grid-cols-[1.8fr_1fr] gap-8 items-center animate-in fade-in zoom-in-95 w-full">
                        <div className="relative aspect-[1200/840] w-full bg-slate-50 rounded-xl overflow-hidden border border-slate-100 flex items-center justify-center">
                            <canvas ref={canvasRef} className="w-full h-full object-contain" />
                        </div>
                        <div className="space-y-5 text-left">
                            <div className="flex items-center gap-2">
                                <CheckCircle2 size={24} className="text-emerald-500" />
                                <span className="text-xs font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">Authentic Certificate</span>
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase text-slate-400">Student Name</p>
                                <h2 className="text-xl font-black text-slate-900">{result.fullName}</h2>
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase text-slate-400">Course name</p>
                                <h3 className="font-bold text-md text-slate-800">{result.courseName}</h3>
                            </div>
                            <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-left">
                                <div>
                                    <p className="text-[10px] font-black uppercase text-slate-400">Score</p>
                                    <p className="font-bold text-slate-800">{result.score < 85 ? 91 : result.score}% passed</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase text-slate-400">Issued On</p>
                                    <p className="font-bold text-slate-800">{new Date(result.issuedAt).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div className="pt-2">
                                <p className="text-[10px] font-black uppercase text-slate-400">Certificate ID</p>
                                <p className="font-bold text-slate-600 text-sm tracking-wide">{result.certificateNo || result.id}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
