// Creates the guest developer and guest client, plus sample requests to explore.
// Run with: npm run seed:guests
// Safe to run again: it only writes the documents listed here, which puts the
// sample requests back to how they started. It never deletes anything.
// The IDs must match src/lib/auth/guest.ts.
import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const {
  FIREBASE_PROJECT_ID: projectId,
  FIREBASE_CLIENT_EMAIL: clientEmail,
  FIREBASE_PRIVATE_KEY,
} = process.env;
const privateKey = FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
if (!projectId || !clientEmail || !privateKey) {
  throw new Error("Missing Firebase Admin credentials in .env");
}

const app = initializeApp({
  credential: cert({ projectId, clientEmail, privateKey }),
});
const auth = getAuth(app);
const db = getFirestore(app);

const developer = {
  uid: "guest-developer",
  role: "developer",
  name: "Guest Developer",
  email: "guest-developer@example.com",
};
const client = {
  uid: "guest-client",
  role: "client",
  name: "Guest Client",
  email: "guest-client@example.com",
};

const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);
const calendarDate = (days) => daysFromNow(days).toISOString().slice(0, 10);

const requests = [
  {
    id: "guest-request-open",
    title: "Add a newsletter signup form",
    description:
      "We'd like visitors to be able to join our mailing list from the footer of every page.",
    status: "open",
    submittedDaysAgo: 1,
  },
  {
    id: "guest-request-proposal",
    title: "Speed up the product gallery",
    description:
      "The gallery takes a long time to load on phones, especially with a slow connection.",
    status: "awaiting_approval",
    submittedDaysAgo: 4,
    proposal: {
      id: "guest-proposal-gallery",
      description:
        "Resize and compress the gallery images, and load them only as visitors scroll to them.",
      priceCents: 32000,
      estimatedCompletionDate: calendarDate(14),
    },
  },
  {
    id: "guest-request-progress",
    title: "Update the homepage banner",
    description: "Please swap the banner for our spring campaign artwork and text.",
    status: "in_progress",
    submittedDaysAgo: 9,
    proposal: {
      id: "guest-proposal-banner",
      description: "Replace the banner image and text, and check it on phones and tablets.",
      priceCents: 45000,
      estimatedCompletionDate: calendarDate(7),
    },
  },
  {
    id: "guest-request-completed",
    title: "Fix the contact form",
    description: "Messages from the contact form aren't reaching our inbox.",
    status: "completed",
    submittedDaysAgo: 24,
    proposal: {
      id: "guest-proposal-contact",
      description: "Find out why messages are lost, fix it, and send test messages.",
      priceCents: 15000,
      estimatedCompletionDate: calendarDate(-15),
    },
  },
];

const comments = [
  {
    id: "guest-comment-1",
    workRequestId: "guest-request-progress",
    author: client,
    text: "Could the button match the orange in our logo?",
    daysAgo: 3,
  },
  {
    id: "guest-comment-2",
    workRequestId: "guest-request-progress",
    author: developer,
    text: "Yes, I'll use the same orange and check that the text is still easy to read.",
    daysAgo: 2,
  },
];

async function ensureUser({ uid, role, name, email }) {
  try {
    await auth.getUser(uid);
  } catch (error) {
    if (error.code !== "auth/user-not-found") throw error;
    // no password, so the account can only be used through the guest buttons
    await auth.createUser({ uid, email, displayName: name });
  }
  await auth.setCustomUserClaims(uid, { role });
}

await Promise.all([ensureUser(developer), ensureUser(client)]);

const batch = db.batch();
batch.set(db.collection("developers").doc(developer.uid), {
  authUserId: developer.uid,
  name: developer.name,
  email: developer.email,
  createdAt: daysFromNow(-30),
});
batch.set(db.collection("clients").doc(client.uid), {
  authUserId: client.uid,
  developerId: developer.uid,
  name: client.name,
  email: client.email,
  status: "active",
  createdAt: daysFromNow(-30),
});
for (const { id, submittedDaysAgo, ...request } of requests) {
  batch.set(db.collection("workRequests").doc(id), {
    ...request,
    clientId: client.uid,
    developerId: developer.uid,
    submittedAt: daysFromNow(-submittedDaysAgo),
    updatedAt: daysFromNow(-submittedDaysAgo),
  });
}
for (const { id, author, daysAgo, workRequestId, text } of comments) {
  batch.set(db.collection("comments").doc(id), {
    workRequestId,
    authorId: author.uid,
    authorRole: author.role,
    text,
    createdAt: daysFromNow(-daysAgo),
  });
}
await batch.commit();

console.log(
  `Guest accounts ready in ${projectId}, with ${requests.length} sample requests.`,
);
