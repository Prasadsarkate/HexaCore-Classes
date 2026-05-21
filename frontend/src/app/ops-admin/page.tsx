"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import {
  getOpsInternshipEnrollments,
  getOpsPayments,
  getOpsSubjectEnrollments,
  saveOpsPaymentConfig,
  verifyOpsPayment,
} from "@/services/api";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function OpsAdminPage() {
  const { profile, loading } = useAuth();
  const router = useRouter();
  const [subjectCount, setSubjectCount] = useState(0);
  const [internshipCount, setInternshipCount] = useState(0);
  const [payments, setPayments] = useState<any[]>([]);
  const [form, setForm] = useState({
    entity_type: "COURSE",
    entity_id: "",
    entity_name: "",
    amount: "",
    upi_id: "",
    qr_image_url: "",
    payment_instructions: "",
  });

  useEffect(() => {
    if (loading) return;
    if (!profile || profile.role !== "super_admin") {
      router.replace("/403");
      return;
    }
    loadData();
  }, [profile, loading]);

  const loadData = async () => {
    const [subjects, internships, pending] = await Promise.all([
      getOpsSubjectEnrollments(),
      getOpsInternshipEnrollments(),
      getOpsPayments(true),
    ]);
    setSubjectCount((subjects || []).length);
    setInternshipCount((internships || []).length);
    setPayments(pending || []);
  };

  const saveConfig = async () => {
    await saveOpsPaymentConfig({
      ...form,
      amount: Number(form.amount || "0"),
    });
    setForm({
      entity_type: "COURSE",
      entity_id: "",
      entity_name: "",
      amount: "",
      upi_id: "",
      qr_image_url: "",
      payment_instructions: "",
    });
  };

  const verifyPayment = async (paymentId: string, approved: boolean) => {
    await verifyOpsPayment(paymentId, approved, approved ? undefined : "Rejected by super admin");
    await loadData();
  };

  return (
    <AdminLayout
      title="Operations Hub"
      subtitle="Super admin only operations controls"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-slate-900 border-slate-800"><CardContent className="p-5"><p className="text-slate-400">Course Enrollments</p><p className="text-3xl font-black text-white">{subjectCount}</p></CardContent></Card>
        <Card className="bg-slate-900 border-slate-800"><CardContent className="p-5"><p className="text-slate-400">Internships</p><p className="text-3xl font-black text-white">{internshipCount}</p></CardContent></Card>
        <Card className="bg-slate-900 border-slate-800"><CardContent className="p-5"><p className="text-slate-400">Pending Payments</p><p className="text-3xl font-black text-white">{payments.length}</p></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader><CardTitle>Payment Configuration</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input placeholder="Entity Type" value={form.entity_type} onChange={(e) => setForm((p) => ({ ...p, entity_type: e.target.value.toUpperCase() }))} />
            <Input placeholder="Entity ID" value={form.entity_id} onChange={(e) => setForm((p) => ({ ...p, entity_id: e.target.value }))} />
            <Input placeholder="Entity Name" value={form.entity_name} onChange={(e) => setForm((p) => ({ ...p, entity_name: e.target.value }))} />
            <Input placeholder="Amount" value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} />
            <Input placeholder="UPI ID" value={form.upi_id} onChange={(e) => setForm((p) => ({ ...p, upi_id: e.target.value }))} />
            <Input placeholder="QR URL" value={form.qr_image_url} onChange={(e) => setForm((p) => ({ ...p, qr_image_url: e.target.value }))} />
            <Input className="md:col-span-2" placeholder="Instructions" value={form.payment_instructions} onChange={(e) => setForm((p) => ({ ...p, payment_instructions: e.target.value }))} />
            <Button className="md:col-span-2" onClick={saveConfig}>Save Config</Button>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader><CardTitle>Pending Verifications</CardTitle></CardHeader>
          <CardContent className="space-y-3 max-h-[420px] overflow-auto">
            {payments.length === 0 && <p className="text-slate-400 text-sm">No pending payments.</p>}
            {payments.map((p) => (
              <div key={p.id} className="rounded-xl border border-slate-800 p-4">
                <p className="font-bold text-white">{p.user_name || p.user_email || p.user_id}</p>
                <p className="text-xs text-slate-400">{p.entity_type} | {p.amount}</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" onClick={() => verifyPayment(p.id, true)}>Approve</Button>
                  <Button size="sm" variant="destructive" onClick={() => verifyPayment(p.id, false)}>Reject</Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}