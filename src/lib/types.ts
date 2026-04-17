export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  createdBy: string;
  createdByEmail: string;
  assignedTo: string[];
  assignedToEmails: string[];
  groupId: string;
  participants: string[];
  createdAt: number;
  updatedAt: number;
  lastMessageAt: number | null;
}

export interface Message {
  id: string;
  content: string;
  authorId: string;
  authorEmail: string;
  createdAt: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  groupId: string;
  groupName: string;
}

export interface Group {
  id: string;
  name: string;
  createdBy: string;
  createdAt: number;
}
