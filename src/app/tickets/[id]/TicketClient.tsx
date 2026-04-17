"use client";

import { useEffect, useRef, useState } from "react";
import {
  doc,
  onSnapshot,
  collection,
  addDoc,
  updateDoc,
  query,
  orderBy,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { Ticket, Message, TicketStatus, UserProfile } from "@/lib/types";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Navbar } from "@/components/Navbar";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNow } from "@/lib/utils";

export default function TicketClient({ id }: { id: string }) {
  const { user, profile } = useAuth();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [groupMembers, setGroupMembers] = useState<UserProfile[]>([]);
  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);
  const [ticketLoading, setTicketLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubTicket = onSnapshot(doc(db, "tickets", id), (snap) => {
      if (snap.exists()) {
        setTicket({ id: snap.id, ...snap.data() } as Ticket);
      }
      setTicketLoading(false);
    });

    const q = query(collection(db, "tickets", id, "messages"), orderBy("createdAt", "asc"));
    const unsubMessages = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Message)));
    });

    return () => {
      unsubTicket();
      unsubMessages();
    };
  }, [id]);

  // Pobierz członków grupy
  useEffect(() => {
    if (!profile?.groupId) return;
    const q = query(collection(db, "users"), where("groupId", "==", profile.groupId));
    getDocs(q).then((snap) => {
      setGroupMembers(snap.docs.map((d) => ({ uid: d.id, ...d.data() } as UserProfile)));
    });
  }, [profile?.groupId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !messageText.trim()) return;
    setSending(true);
    const now = Date.now();
    try {
      await addDoc(collection(db, "tickets", id, "messages"), {
        content: messageText.trim(),
        authorId: user.uid,
        authorEmail: user.email,
        createdAt: now,
      });
      await updateDoc(doc(db, "tickets", id), {
        lastMessageAt: now,
        updatedAt: now,
      });
      setMessageText("");
    } finally {
      setSending(false);
    }
  };

  const changeStatus = async (status: TicketStatus) => {
    await updateDoc(doc(db, "tickets", id), { status, updatedAt: Date.now() });
  };

  const toggleAssignee = async (uid: string) => {
    const member = groupMembers.find((m) => m.uid === uid);
    if (!member || !ticket) return;

    const currentAssignedTo = Array.isArray(ticket.assignedTo) ? ticket.assignedTo : [];
    const currentAssignedToEmails = Array.isArray(ticket.assignedToEmails) ? ticket.assignedToEmails : [];

    const isAssigned = currentAssignedTo.includes(uid);
    const newAssignedTo = isAssigned
      ? currentAssignedTo.filter((id) => id !== uid)
      : [...currentAssignedTo, uid];
    const newAssignedToEmails = isAssigned
      ? currentAssignedToEmails.filter((e) => e !== member.email)
      : [...currentAssignedToEmails, member.email];
    const newParticipants = Array.from(
      new Set([ticket.createdBy, ...newAssignedTo])
    );

    await updateDoc(doc(db, "tickets", id), {
      assignedTo: newAssignedTo,
      assignedToEmails: newAssignedToEmails,
      participants: newParticipants,
      updatedAt: Date.now(),
    });
  };

  if (ticketLoading) {
    return (
      <ProtectedRoute>
        <Navbar />
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </ProtectedRoute>
    );
  }

  if (!ticket) {
    return (
      <ProtectedRoute>
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 py-8">
          <p className="text-muted-foreground">Zgłoszenie nie istnieje.</p>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Lewa kolumna: czat */}
          <div className="md:col-span-2 flex flex-col gap-4">
            <div>
              <h1 className="text-xl font-semibold">{ticket.title}</h1>
              <p className="text-muted-foreground mt-1 text-sm">{ticket.description}</p>
            </div>

            <Separator />

            <ScrollArea className="h-[420px] border rounded-lg p-4 bg-muted/20">
              {messages.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8">
                  Brak wiadomości. Napisz pierwszą.
                </p>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg) => {
                    const isMe = msg.authorId === user?.uid;
                    return (
                      <div key={msg.id} className={`flex gap-2.5 ${isMe ? "flex-row-reverse" : ""}`}>
                        <Avatar className="h-7 w-7 shrink-0 mt-0.5">
                          <AvatarFallback className="text-xs">
                            {msg.authorEmail.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className={`max-w-[75%] ${isMe ? "items-end" : "items-start"} flex flex-col gap-1`}>
                          <div className={`rounded-xl px-3 py-2 text-sm ${isMe ? "bg-primary text-primary-foreground" : "bg-background border"}`}>
                            {msg.content}
                          </div>
                          <span className="text-xs text-muted-foreground px-1">
                            {formatDistanceToNow(msg.createdAt)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottomRef} />
                </div>
              )}
            </ScrollArea>

            <form onSubmit={sendMessage} className="flex gap-2">
              <Textarea
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Napisz wiadomość..."
                rows={2}
                className="resize-none"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(e);
                  }
                }}
              />
              <Button type="submit" disabled={sending || !messageText.trim()} className="self-end">
                Wyślij
              </Button>
            </form>
          </div>

          {/* Prawa kolumna: szczegóły */}
          <div className="space-y-5">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Status</p>
              <Select value={ticket.status} onValueChange={(v) => changeStatus(v as TicketStatus)}>
                <SelectTrigger>
                  {{
                    open: "Otwarte",
                    in_progress: "W toku",
                    resolved: "Rozwiązane",
                    closed: "Zamknięte",
                  }[ticket.status]}
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Otwarte</SelectItem>
                  <SelectItem value="in_progress">W toku</SelectItem>
                  <SelectItem value="resolved">Rozwiązane</SelectItem>
                  <SelectItem value="closed">Zamknięte</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
                Przypisz użytkowników (grupa: {profile?.groupName})
              </p>
              <div className="space-y-1">
                {groupMembers
                  .filter((m) => m.uid !== ticket.createdBy)
                  .map((member) => {
                    const assigned = Array.isArray(ticket.assignedTo) && ticket.assignedTo.includes(member.uid);
                    return (
                      <button
                        key={member.uid}
                        onClick={() => toggleAssignee(member.uid)}
                        disabled={user?.uid !== ticket.createdBy}
                        className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed ${assigned
                            ? "bg-primary/10 text-primary font-medium"
                            : "hover:bg-muted text-muted-foreground"
                          }`}
                      >
                        <Avatar className="h-5 w-5 shrink-0">
                          <AvatarFallback className="text-[10px]">
                            {member.email.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate">{member.email}</span>
                        {assigned && <span className="ml-auto text-xs">✓</span>}
                      </button>
                    );
                  })}
                {groupMembers.filter((m) => m.uid !== ticket.createdBy).length === 0 && (
                  <p className="text-xs text-muted-foreground italic">Brak innych członków grupy.</p>
                )}
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Szczegóły</p>
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Autor</span>
                  <span className="truncate max-w-[60%] text-right">{ticket.createdByEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Utworzono</span>
                  <span>{formatDistanceToNow(ticket.createdAt)}</span>
                </div>
              </div>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <StatusBadge status={ticket.status} />
              <span className="text-xs text-muted-foreground">{messages.length} wiad.</span>
            </div>
          </div>
        </div>
      </main>
    </ProtectedRoute>
  );
}
