import { Link, useRouteError } from 'react-router-dom';

export function NotFoundPage() {
  const error = useRouteError();
  const message = error instanceof Error ? error.message : undefined;

  return (
    <section className="space-y-4" role="alert">
      <p className="text-sm font-medium text-primary">404</p>
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-muted-foreground">The page may have moved or the address may be incorrect.</p>
      {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
      <Link className="text-sm font-medium underline underline-offset-4" to="/">
        Return to the start page
      </Link>
    </section>
  );
}
