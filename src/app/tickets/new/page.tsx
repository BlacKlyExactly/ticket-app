"use client";

import { useState } from "react";
import { collection, addDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewTicketPage() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user || !profile) return;

    if (title.trim().length === 0) {
      setError("Tytuł jest wymagany");
      return;
    }

    if (description.trim().length === 0) {
      setError("Opis jest wymagany");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const now = Date.now();

      const docRef = await addDoc(collection(db, "tickets"), {
        title: title.trim(),
        description: description.trim(),
        status: "open",
        createdBy: user.uid,
        createdByEmail: user.email,
        assignedTo: [],
        assignedToEmails: [],
        groupId: profile.groupId,
        participants: [user.uid],
        createdAt: now,
        updatedAt: now,
        lastMessageAt: null,
      });

      router.push(`/tickets/${docRef.id}`);
    } catch {
      setError("Błąd podczas tworzenia zgłoszenia.");
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Nowe zgłoszenie</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="title">Tytuł</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Krótki opis problemu"
                  required
                  maxLength={200}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="description">Opis</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Szczegółowy opis zgłoszenia..."
                  rows={5}
                  required
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={loading || !profile}>
                  {loading ? "Tworzenie..." : "Utwórz zgłoszenie"}
                </Button>
                <Button type="button" variant="outline" onClick={() => router.back()}>
                  Anuluj
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </ProtectedRoute>
  );
}
