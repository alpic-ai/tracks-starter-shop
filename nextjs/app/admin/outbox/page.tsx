import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";

export default async function OutboxPage() {
  await connection();
  const emails = await prisma.email.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }] });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Outbox</h1>
      {emails.length === 0 ? (
        <p className="text-sm text-stone-600">No emails yet.</p>
      ) : (
        <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
          {emails.map((email) => (
            <li key={email.id}>
              <details className="group p-4">
                <summary className="flex cursor-pointer flex-wrap gap-x-4 text-sm">
                  <span className="font-medium">{email.subject}</span>
                  <span className="text-stone-500">{email.to}</span>
                  <span className="ml-auto text-stone-500">{formatDate(email.createdAt)}</span>
                </summary>
                <pre className="mt-3 font-sans text-sm whitespace-pre-wrap text-stone-700">{email.body}</pre>
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
