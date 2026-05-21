"use client";

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Loader2, ArrowLeft, FileType } from 'lucide-react';
import { useSearchParams, useRouter } from 'next/navigation';
import { verifyCertificate } from '@/services/api';
import { jsPDF } from 'jspdf';

export default function CertificatePage() {
    const searchParams = useSearchParams();
    const certNo = searchParams.get('certNo');
    const navigate = useRouter();
    
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [cert, setCert] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [fontsLoaded, setFontsLoaded] = useState(false);

    // --- Load Google Fonts Dynamically ---
    useEffect(() => {
        const link = document.createElement('link');
        link.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Great+Vibes&family=Montserrat:wght@400;500;600&family=Playfair+Display:ital,wght@0,600;1,600&display=swap';
        link.rel = 'stylesheet';
        link.onload = () => setFontsLoaded(true);
        document.head.appendChild(link);
    }, []);

    const loadCertificate = useCallback(async () => {
        if (!certNo) {
            setError("Certificate number is missing in URL.");
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        try {
            const data = await verifyCertificate(certNo);
            setCert(data);
        } catch (err: any) {
            setError(err.message || "Certificate not found.");
        } finally {
            setIsLoading(false);
        }
    }, [certNo]);

    useEffect(() => {
        loadCertificate();
    }, [loadCertificate]);

    const loadImage = (src: string): Promise<HTMLImageElement> => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.src = src;
            img.onload = () => resolve(img);
            img.onerror = (e) => reject(e);
        });
    };

    // --- Main Drawing Logic (User's Upgrade applied correctly) ---
const drawCertificate = useCallback(async () => {
        if (!canvasRef.current || !cert || !fontsLoaded) return;

        await document.fonts.ready;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const width = 1200;
        const height = 840;
        canvas.width = width;
        canvas.height = height;

        // Colors based on the image
        const darkBlue = '#14213d';
        const lightGold = '#e5c07b';
        const solidGold = '#c5a059';
        const textGray = '#333333';
        const bgCream = '#f8f7f2';

        // 1. Background (Cream Paper)
        ctx.fillStyle = bgCream;
        ctx.fillRect(0, 0, width, height);

        // Subtle texture lines (optional, simulating canvas/paper)
        ctx.strokeStyle = 'rgba(0,0,0,0.02)';
        ctx.lineWidth = 1;
        for (let i = 0; i < height; i += 4) {
            ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(width, i); ctx.stroke();
        }

        // 2. Outer Border (Dark Blue & Gold)
        ctx.strokeStyle = darkBlue;
        ctx.lineWidth = 16;
        ctx.strokeRect(20, 20, width - 40, height - 40);

        ctx.strokeStyle = solidGold;
        ctx.lineWidth = 4;
        ctx.strokeRect(42, 42, width - 84, height - 84);

        ctx.lineWidth = 1;
        ctx.strokeRect(52, 52, width - 104, height - 104);

        // 3. Ornate Corners
        const drawCorner = (x: number, y: number, scaleX: number, scaleY: number) => {
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(scaleX, scaleY);
            ctx.strokeStyle = darkBlue;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(42, 100); ctx.lineTo(42, 42); ctx.lineTo(100, 42);
            ctx.stroke();

            ctx.strokeStyle = solidGold;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(60, 120); ctx.lineTo(60, 60); ctx.lineTo(120, 60);
            ctx.moveTo(70, 130); ctx.lineTo(70, 70); ctx.lineTo(130, 70);
            ctx.stroke();

            ctx.fillStyle = solidGold;
            ctx.beginPath();
            ctx.moveTo(42, 60); ctx.lineTo(48, 54); ctx.lineTo(54, 60); ctx.lineTo(48, 66);
            ctx.fill();
            ctx.restore();
        };

        drawCorner(0, 0, 1, 1);
        drawCorner(width, 0, -1, 1);
        drawCorner(0, height, 1, -1);
        drawCorner(width, height, -1, -1);

        // 4. Header & Logo area
        ctx.textAlign = 'center';

        ctx.fillStyle = darkBlue;
        ctx.font = 'bold 60px "Cinzel", serif';
        ctx.fillText('H', width / 2 - 20, 120);
        ctx.fillStyle = solidGold;
        ctx.fillText('C', width / 2 + 20, 120);

        ctx.strokeStyle = solidGold;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(width / 2, 100, 30, 10, Math.PI / 4, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(width / 2, 100, 30, 10, -Math.PI / 4, 0, Math.PI * 2); ctx.stroke();

        ctx.fillStyle = darkBlue;
        ctx.font = 'bold 24px "Montserrat", sans-serif';
        ctx.letterSpacing = '2px';
        ctx.fillText('HEXACORE CLASSES', width / 2, 160);
        ctx.letterSpacing = '0px';

        // 5. Title "CERTIFICATE of COMPLETION"
        ctx.fillStyle = solidGold;
        ctx.font = 'bold 54px "Cinzel", serif';
        ctx.fillText('CERTIFICATE', width / 2 - 200, 230);

        ctx.fillStyle = darkBlue;
        ctx.font = 'italic 54px "Playfair Display", serif';
        ctx.fillText('of', width / 2 + 15, 230);

        ctx.fillStyle = darkBlue;
        ctx.font = 'bold 54px "Cinzel", serif';
        ctx.fillText('COMPLETION', width / 2 + 235, 230);

        ctx.fillStyle = textGray;
        ctx.font = '500 20px "Montserrat", sans-serif';
        ctx.fillText('This is to certify that', width / 2, 290);

        // 6. Student Name
        ctx.fillStyle = '#000000';
        ctx.font = '55px "Great Vibes", cursive';
        const formattedName = cert.fullName.split(' ').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
        ctx.fillText(formattedName, width / 2, 380);

        ctx.fillStyle = textGray;
        ctx.font = '600 22px "Montserrat", sans-serif';
        ctx.fillText('Completed the Course with: HexaCore Classes', width / 2, 422);

        // --- Course Name Drawing ---
        ctx.fillStyle = '#B45309'; // Elegant Golden Brown / Amber or dark gold
        ctx.font = 'bold 36px "Cinzel", serif';
        ctx.fillText(`${cert.courseName?.toUpperCase() || 'COURSE'}`, width / 2, 470);

        // 7. Body Description
        ctx.fillStyle = '#444444';
        ctx.font = '400 17px "Montserrat", sans-serif';
        const lines = [
            "This course provided an in-depth exploration of core principles, practical applications,",
            "and emerging trends. The graduate has demonstrated proficiency in essential skills",
            "and a commitment to professional development."
        ];
        lines.forEach((line, index) => {
            ctx.fillText(line, width / 2, 500 + (index * 26));
        });

        // 8. Bottom Section 
        const bottomY = height - 160;
        const leftX = 85; // Adjusted left padding

        ctx.textAlign = 'left';
        ctx.fillStyle = textGray;
        ctx.font = '500 16px "Montserrat", sans-serif';
        ctx.fillText(`Date of Issue: ${new Date(cert.issuedAt).toLocaleDateString()}`, leftX, bottomY - 55);
        ctx.fillText(`Certificate ID: ${cert.certificateNo}`, leftX, bottomY - 35);

        const qrBoxY = bottomY - 10;
        // Bada gradient box (width 220, height 70)
        const grad = ctx.createLinearGradient(leftX - 5, qrBoxY, leftX + 285, qrBoxY + 90);
        grad.addColorStop(0, '#e5c07b');
        grad.addColorStop(0.5, '#f3e5ab');
        grad.addColorStop(1, '#c5a059');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(leftX - 5, qrBoxY, 290, 90, 10);
        ctx.shadowColor = 'rgba(0,0,0,0.15)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 2;
        ctx.fill();
        ctx.shadowColor = 'transparent';

        // White background for QR code (bada box 54x54)
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(leftX + 10, qrBoxY + 10, 70, 70, 6);
        ctx.fill();

        try {
            // QR code ki clarity ke liye API me size badhaya hai (150x150)
            const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=https://hexacoreclasses.in/verify?certNo=${cert.certificateNo}`;
            const qrImg = await loadImage(qrUrl);
            // QR code drawing area bada kar diya (50x50)
            ctx.drawImage(qrImg, leftX + 14, qrBoxY + 14, 62, 62);
        } catch (e) {
            console.error("QR Code load failed", e);
        }

        ctx.fillStyle = '#000000';
        ctx.font = 'bold 17px "Montserrat", sans-serif'; // Text thoda bada kiya
        ctx.textBaseline = 'middle';
        ctx.fillText('Verify Online', leftX + 90, qrBoxY + 45); // Center me align kiya
        ctx.textBaseline = 'alphabetic'; // Reset for other text

        // --- Center: Premium Gold Seal ---
        const sealX = width / 2;
        const sealY = bottomY + 30;

        ctx.save();
        ctx.translate(sealX, sealY);

        // Advanced Metallic Gradients for Seal
        const goldOuter = ctx.createRadialGradient(0, 0, 40, 0, 0, 70);
        goldOuter.addColorStop(0, '#e8c87c');
        goldOuter.addColorStop(0.5, '#c5a059');
        goldOuter.addColorStop(1, '#a67c00');

        const goldInner = ctx.createRadialGradient(0, 0, 0, 0, 0, 45);
        goldInner.addColorStop(0, '#fff3cc');
        goldInner.addColorStop(0.7, '#e8c87c');
        goldInner.addColorStop(1, '#c5a059');

        // Draw Ribbons first (behind the seal)
        // Left Ribbon and its shadow fold
        ctx.fillStyle = '#8a6300'; // Dark shadow fold
        ctx.beginPath(); ctx.moveTo(-20, 40); ctx.lineTo(-10, 50); ctx.lineTo(-20, 50); ctx.fill();
        ctx.fillStyle = goldOuter;
        ctx.beginPath(); ctx.moveTo(-20, 45); ctx.lineTo(-45, 115); ctx.lineTo(-15, 95); ctx.lineTo(5, 110); ctx.lineTo(0, 45); ctx.fill();

        // Right Ribbon and its shadow fold
        ctx.fillStyle = '#8a6300'; // Dark shadow fold
        ctx.beginPath(); ctx.moveTo(20, 40); ctx.lineTo(10, 50); ctx.lineTo(20, 50); ctx.fill();
        ctx.fillStyle = goldOuter;
        ctx.beginPath(); ctx.moveTo(20, 45); ctx.lineTo(45, 115); ctx.lineTo(15, 95); ctx.lineTo(-5, 110); ctx.lineTo(0, 45); ctx.fill();

        // Ribbon decorative lines
        ctx.strokeStyle = '#8a6300';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(-20, 55); ctx.lineTo(-35, 105); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(20, 55); ctx.lineTo(35, 105); ctx.stroke();

        // Outer Sunburst Edge
        ctx.fillStyle = goldOuter;
        ctx.shadowColor = 'rgba(0,0,0,0.35)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 5;
        ctx.beginPath();
        for (let i = 0; i < 60; i++) {
            const angle = (i / 60) * Math.PI * 2;
            const radius = i % 2 === 0 ? 70 : 62;
            ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
        }
        ctx.closePath();
        ctx.fill();

        // Reset shadow for inner elements
        ctx.shadowColor = 'transparent';

        // Inner Ridge (Dark Blue ring)
        ctx.fillStyle = darkBlue;
        ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill();

        // Inner Gold Face
        ctx.fillStyle = goldInner;
        ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();

        // Inner Dashed border for premium look
        ctx.strokeStyle = darkBlue;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 4]);
        ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]); // reset dashes

        // Center Logo 'H' and Seal Text
        ctx.fillStyle = darkBlue;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.font = 'bold 38px "Cinzel", serif';
        ctx.fillText('H', 0, 0); // perfectly centered

        // Helper function to draw circular text inside the seal
        const drawCircularText = (text: string, radius: number, isBottom: boolean, fontSize: number, tracking: number) => {
            ctx.font = `bold ${fontSize}px "Montserrat", sans-serif`;
            ctx.save();
            ctx.textBaseline = 'middle';
            ctx.textAlign = 'center';

            // Calculate total angle taken by the text
            let totalAngle = 0;
            for (let i = 0; i < text.length; i++) {
                totalAngle += (ctx.measureText(text[i]).width + tracking) / radius;
            }

            // Starting angle (0 degree is Center-Top for -radius, and Center-Bottom for +radius)
            let currentAngle = isBottom ? totalAngle / 2 : -totalAngle / 2;

            for (let i = 0; i < text.length; i++) {
                const char = text[i];
                const theta = (ctx.measureText(char).width + tracking) / radius;

                ctx.save();
                if (isBottom) {
                    currentAngle -= theta / 2;
                    ctx.rotate(currentAngle);
                    ctx.translate(0, radius);
                    ctx.rotate(Math.PI); // Flip so it reads correctly at bottom
                    currentAngle -= theta / 2;
                } else {
                    currentAngle += theta / 2;
                    ctx.rotate(currentAngle);
                    ctx.translate(0, -radius);
                    currentAngle += theta / 2;
                }
                ctx.fillText(char, 0, 0);
                ctx.restore();
            }
            ctx.restore();
        };

        // Draw curved text inside the seal ring (Adjusted size and radius for perfect top fit)
        drawCircularText('OFFICIAL ACCREDITATION', 37, false, 6.5, 0.8);
        drawCircularText('★ SINCE 2018 ★', 37, true, 6.5, 0.8);

        ctx.restore();

        // --- Right: Signature ---
        ctx.textAlign = 'center';
        ctx.fillStyle = '#000000';
        ctx.font = '46px "Great Vibes", cursive';
        ctx.fillText('Prasad', width - 200, bottomY + 10);

        ctx.strokeStyle = '#888888';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(width - 320, bottomY + 20);
        ctx.lineTo(width - 80, bottomY + 20);
        ctx.stroke();

        ctx.fillStyle = '#000000';
        ctx.font = 'bold 16px "Montserrat", sans-serif';
        ctx.fillText('PRASAD SARKATE', width - 200, bottomY + 45);

        ctx.fillStyle = textGray;
        ctx.font = '400 13px "Montserrat", sans-serif';
        ctx.fillText('DIRECTOR, HEXACORE CLASSES', width - 200, bottomY + 65);

    }, [cert, fontsLoaded]);

    useEffect(() => {
        if (cert && fontsLoaded) {
            drawCertificate();
        }
    }, [cert, fontsLoaded, drawCertificate]);

    // --- PDF Download Handler ---
    const handleDownloadPDF = () => {
        if (!canvasRef.current || !cert) return;
        const canvas = canvasRef.current;
        const imgData = canvas.toDataURL('image/jpeg', 1.0);

        const pdf = new jsPDF({
            orientation: 'landscape',
            unit: 'px',
            format: [canvas.width, canvas.height]
        });

        pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width, canvas.height);
        pdf.save(`${cert.fullName?.replace(/\s+/g, '_') || 'Certificate'}.pdf`);
    };

    const handleGoBack = () => {
        navigate.back();
    };

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
            <div className="max-w-4xl w-full space-y-4">
                <div className="flex items-center justify-between text-white">
                    <button
                        className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-white transition-colors"
                        onClick={handleGoBack}
                    >
                        <ArrowLeft size={16} /> Back
                    </button>
                    {cert && (
                        <button
                            onClick={handleDownloadPDF}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 font-bold text-slate-900 transition-colors"
                        >
                            <FileType size={18} />
                            Download Professional PDF
                        </button>
                    )}
                </div>

                {isLoading || !fontsLoaded ? (
                    <div className="aspect-[10/7] bg-slate-900 rounded-2xl flex flex-col items-center justify-center border border-slate-800">
                        <Loader2 className="animate-spin text-amber-500 mb-4" size={48} />
                        <p className="text-slate-400">Loading High-Grade Certificate...</p>
                    </div>
                ) : error ? (
                    <div className="aspect-[10/7] bg-slate-900 rounded-2xl flex items-center justify-center border border-red-500/30 text-red-500 font-bold">
                        {error}
                    </div>
                ) : (
                    <div className="w-full aspect-[10/7] bg-white rounded-2xl overflow-hidden shadow-2xl relative border-4 border-slate-800 flex justify-center items-center">
                        <canvas
                            ref={canvasRef}
                            className="w-full h-full object-contain"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}