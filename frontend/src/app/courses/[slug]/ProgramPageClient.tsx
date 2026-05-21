"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSubjectById, getPlaylists, getSubjectEnrollments } from "@/services/api";
import ProgramClient from "@/components/programs/ProgramClient";
import type { Subject, Playlist } from "@/types/types";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function ProgramPageClient() {
    const params = useParams();
    const navigate = useRouter();
    const { user } = useAuth();
    const slug = params?.slug as string;
    
    const [subject, setSubject] = useState<Subject | null>(null);
    const [playlists, setPlaylists] = useState<Playlist[]>([]);
    const [subjectEnrollments, setSubjectEnrollments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!slug) return;
        
        // UUID is 36 chars: fits XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX
        const id = slug.slice(-36); 
        if (!id || id.length !== 36) return;

        setLoading(true);
        Promise.all([
            getSubjectById(id),
            getPlaylists(),
            user ? getSubjectEnrollments(user.id) : Promise.resolve([])
        ]).then(([subjectData, playlistsData, enrollmentsData]) => {
            setSubject(subjectData);
            setPlaylists(playlistsData.filter((p: Playlist) => p.subject_id === id));
            setSubjectEnrollments(Array.isArray(enrollmentsData) ? enrollmentsData : []);
        }).catch(err => {
            console.error("Failed to load program page:", err);
        }).finally(() => {
            setLoading(false);
        });
    }, [slug, user]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
                <Loader2 className="animate-spin text-primary" size={40} />
            </div>
        );
    }

    if (!subject) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white space-y-4">
                <h2 className="text-2xl font-bold">Program not found</h2>
                <button onClick={() => navigate.push('/courses')} className="text-primary hover:underline">Go back to courses</button>
            </div>
        );
    }

    return <ProgramClient subject={subject} playlists={playlists} subjectEnrollments={subjectEnrollments} setSubjectEnrollments={setSubjectEnrollments} />;
}
