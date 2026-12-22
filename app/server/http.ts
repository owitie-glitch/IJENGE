import { ZodError } from 'zod';
import { configured, Problem } from './backend';

export function guard(req: Request, maxBytes = 8192) {
  if (!configured) throw new Problem('Online management has not been configured.', 503);
  const origin = req.headers.get('origin');
  if (
    !origin ||
    new URL(origin).host !== req.headers.get('host') ||
    req.headers.get('sec-fetch-site') === 'cross-site'
  )
    throw new Problem('Use the form on this website.', 403);
  if (Number(req.headers.get('content-length')) > maxBytes)
    throw new Problem('This file or request is too large.', 413);
}

export function failure(error: unknown) {
  if (error instanceof ZodError) {
    const issue = error.issues[0];
    return Response.json({ error: [issue.path.join(' '), issue.message].join(' ').trim() }, { status: 400 });
  }
  if (error instanceof Problem) return Response.json({ error: error.message }, { status: error.status });
  return Response.json({ error: 'The request could not be completed. Please try again.' }, { status: 500 });
}
