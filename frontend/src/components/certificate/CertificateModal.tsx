"use client";

import { useEffect, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, Share2, Loader2, Award } from 'lucide-react';

interface CertificateModalProps {
    isOpen: boolean;
    onClose: () => void;
    cert: {
        certificateNo: string;
        fullName: string;
        courseName: string;
        score: number;
        issuedAt: string;
    } | null;
}

export default function CertificateModal({ isOpen, onClose, cert }: CertificateModalProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        if (isOpen && cert && canvasRef.current) {
            drawCertificate();
        }
    }, [isOpen, cert]);

    const drawCertificate = async () => {
        if (!cert || !canvasRef.current) return;

        setIsGenerating(true);
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set dimensions (Standard Certificate Ratio approx 4:3 or 16:9)
        canvas.width = 1000;
        canvas.height = 700;

        // 1. Background (Elegant gradient or image overlay)
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(1, '#f8fafc');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 2. Borders
        ctx.strokeStyle = '#3b82f6'; // Primary blue
        ctx.lineWidth = 15;
        ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

        ctx.strokeStyle = '#fbbf24'; // Amber gold
        ctx.lineWidth = 4;
        ctx.strokeRect(25, 25, canvas.width - 50, canvas.height - 50);

        // 3. Header Text
        ctx.textAlign = 'center';
        ctx.fillStyle = '#1e3a8a'; // Dark blue
        ctx.font = 'bold 36px "Inter", system-ui';
        ctx.fillText('CERTIFICATE OF ACCOMPLISHMENT', canvas.width / 2, 120);

        ctx.fillStyle = '#64748b';
        ctx.font = '16px "Inter", sans-serif';
        ctx.fillText('This is proudly presented to', canvas.width / 2, 180);

        // 4. Student Name
        ctx.fillStyle = '#0f172a';
        ctx.font = 'italic bold 48px "Georgia", serif';
        ctx.fillText(cert.fullName || 'Student Name', canvas.width / 2, 240);

        // 5. Course Body
        ctx.fillStyle = '#64748b';
        ctx.font = '16px "Inter", sans-serif';
        ctx.fillText('for successfully completing the course', canvas.width / 2, 300);

        ctx.fillStyle = '#2563eb';
        ctx.font = 'black 32px "Inter", sans-serif';
        ctx.fillText(cert.courseName?.toUpperCase() || 'COURSE NAME', canvas.width / 2, 350);

        // 6. Score & Stats
        ctx.fillStyle = '#475569';
        ctx.font = 'bold 15px "Inter", sans-serif';
        ctx.fillText(`With a passing score of ${cert.score}%`, canvas.width / 2, 390);

        // 7. Verification Details (Bottom Left)
        ctx.textAlign = 'left';
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 12px "Inter", sans-serif';
        ctx.fillText(`Verify at: https://hexacoreclasses.in/verify`, 60, canvas.height - 90);
        ctx.fillStyle = '#64748b';
        ctx.fillText(`Certificate No: ${cert.certificateNo}`, 60, canvas.height - 70);
        ctx.fillText(`Issued On: ${new Date(cert.issuedAt).toLocaleDateString()}`, 60, canvas.height - 50);

        // 8. Signatures (Bottom Right)
        ctx.textAlign = 'center';
        ctx.fillStyle = '#1e293b';
        ctx.font = 'italic 24px "Brush Script MT", cursive, sans-serif';
        ctx.fillText('Prasad Sarkate', canvas.width - 200, canvas.height - 90);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(canvas.width - 300, canvas.height - 80);
        ctx.lineTo(canvas.width - 100, canvas.height - 80);
        ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 12px "Inter", sans-serif';
        ctx.fillText('Authorized Signature', canvas.width - 200, canvas.height - 60);

        // 9. QR Code Draw (Center Right)
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=https://hexacoreclasses.in/verify?cert=${cert.certificateNo}`;
        const qrImg = new Image();
        qrImg.crossOrigin = 'Anonymous';
        qrImg.src = qrUrl;
        
        qrImg.onload = () => {
            // Draw QR code background
            ctx.fillStyle = 'white';
            ctx.fillRect(canvas.width - 140, 60, 100, 100);
            ctx.drawImage(qrImg, canvas.width - 140, 60, 100, 100);
            setIsGenerating(false);
        };

        qrImg.onerror = () => {
            setIsGenerating(false); // Even on fail, finish
        };
    };

    const handleDownload = () => {
        if (!canvasRef.current || !cert) return;
        const link = document.createElement('a');
        link.download = `${cert.courseName.replace(/\s+/g, '_')}_Certificate.png`;
        link.href = canvasRef.current.toDataURL('image/png');
        link.click();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl p-0 overflow-hidden bg-slate-900 border-slate-800 text-white rounded-[2.5rem]">
                <DialogHeader className="p-6 border-b border-slate-800">
                    <DialogTitle className="flex items-center gap-2 text-white">
                        <Award className="text-amber-400" size={24} /> 
                        Your Certificate
                    </DialogTitle>
                </DialogHeader>

                <div className="p-6 flex flex-col items-center gap-6">
                    <div className="w-full aspect-[10/7] bg-white rounded-2xl overflow-hidden shadow-2xl relative border-4 border-slate-800">
                        {isGenerating && (
                            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 backdrop-blur-md z-10">
                                <Loader2 className="animate-spin text-white" size={32} />
                            </div>
                        )}
                        <canvas ref={canvasRef} className="w-full h-full object-contain" />
                    </div>

                    <div className="flex gap-4 w-full justify-center">
                        <Button onClick={handleDownload} className="rounded-full bg-emerald-500 hover:bg-emerald-600 font-bold gap-2">
                            <Download size={18} /> Download Image
                        </Button>
                        <Button 
                            variant="outline" 
                            className="rounded-full border-slate-700 text-slate-300 hover:bg-slate-800 font-bold gap-2"
                            onClick={() => {
                                if (navigator.share && cert) {
                                    navigator.share({
                                        title: `${cert.courseName} Certificate`,
                                        text: `I just earned a certificate in ${cert.courseName} from HexaCore Classes!`,
                                        url: `https://hexacoreclasses.in/verify?cert=${cert.certificateNo}`
                                    });
                                }
                            }}
                        >
                            <Share2 size={18} /> Share
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
