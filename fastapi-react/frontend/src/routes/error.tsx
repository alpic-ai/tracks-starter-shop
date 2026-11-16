import { Link, useRouteError } from 'react-router'
import { ApiError } from '../api.ts'

export default function ErrorPage() {
  const error = useRouteError()
  if (error instanceof ApiError && error.status === 401) {
    return (
      <section className="notice-page">
        <h1>Sign in needed</h1>
        <p>The admin asks for its username and password. Reload the page to enter them.</p>
      </section>
    )
  }
  if (error instanceof ApiError && error.status === 404) {
    return (
      <section className="notice-page">
        <h1>Not found</h1>
        <p>
          {error.message} <Link to="/">Back to the shop</Link>
        </p>
      </section>
    )
  }
  return (
    <section className="notice-page">
      <h1>Something went wrong</h1>
      <p>Please try again in a moment.</p>
    </section>
  )
}
