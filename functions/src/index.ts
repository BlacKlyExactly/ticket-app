import * as admin from "firebase-admin";
import { onDocumentCreated, onDocumentUpdated } from "firebase-functions/v2/firestore";

admin.initializeApp();
const db = admin.firestore();

/**
 * Wywoływana przy tworzeniu nowego ticketu.
 * Tworzy wpis w kolekcji activity.
 */
export const onTicketCreated = onDocumentCreated(
  "tickets/{ticketId}",
  async (event) => {
    const ticket = event.data?.data();
    if (!ticket) return;

    await db.collection("tickets").doc(event.params.ticketId).collection("activity").add({
      type: "created",
      message: `Zgłoszenie zostało utworzone przez ${ticket.createdByEmail}`,
      createdAt: Date.now(),
    });
  }
);

/**
 * Wywoływana przy zmianie statusu ticketu.
 * Loguje zmianę statusu w kolekcji activity.
 */
export const onTicketStatusChanged = onDocumentUpdated(
  "tickets/{ticketId}",
  async (event) => {
    const before = event.data?.before.data();
    const after = event.data?.after.data();
    if (!before || !after) return;

    if (before.status !== after.status) {
      const statusLabels: Record<string, string> = {
        open: "Otwarte",
        in_progress: "W toku",
        resolved: "Rozwiązane",
        closed: "Zamknięte",
      };
      await db
        .collection("tickets")
        .doc(event.params.ticketId)
        .collection("activity")
        .add({
          type: "status_changed",
          message: `Status zmieniony z "${statusLabels[before.status] ?? before.status}" na "${statusLabels[after.status] ?? after.status}"`,
          createdAt: Date.now(),
        });
    }

    if (before.assignedToEmail !== after.assignedToEmail && after.assignedToEmail) {
      await db
        .collection("tickets")
        .doc(event.params.ticketId)
        .collection("activity")
        .add({
          type: "assigned",
          message: `Ticket przypisano do ${after.assignedToEmail}`,
          createdAt: Date.now(),
        });
    }
  }
);

/**
 * Wywoływana przy nowej wiadomości.
 * Aktualizuje licznik wiadomości na tickecie.
 */
export const onMessageCreated = onDocumentCreated(
  "tickets/{ticketId}/messages/{messageId}",
  async (event) => {
    const ticketRef = db.collection("tickets").doc(event.params.ticketId);
    await ticketRef.update({
      messageCount: admin.firestore.FieldValue.increment(1),
    });
  }
);
