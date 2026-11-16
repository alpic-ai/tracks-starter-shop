import { useLoaderData } from 'react-router'
import { api } from '../../api.ts'
import { formatDate } from '../../format.ts'
import type { Email } from '../../types.ts'

export async function loader() {
  return api<Email[]>('/admin/emails')
}

export default function OutboxPage() {
  const emails = useLoaderData<typeof loader>()
  return (
    <>
      <h1>Outbox</h1>
      <p className="muted">Emails the shop would have sent, newest first.</p>
      {emails.length === 0 && <p className="muted">No emails yet.</p>}
      <ul className="outbox">
        {emails.map((email) => (
          <li key={email.id}>
            <details>
              <summary>
                <span className="email-subject">{email.subject}</span>
                <span className="muted">to {email.to}</span>
                <span className="muted">{formatDate(email.created_at)}</span>
              </summary>
              <pre className="email-body">{email.body}</pre>
            </details>
          </li>
        ))}
      </ul>
    </>
  )
}
