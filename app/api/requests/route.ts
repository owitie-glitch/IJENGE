import { guard, failure } from '../../server/http';
import { limit, submit } from '../../server/store';
import { enquiry } from '../../server/validation';

export async function POST(req: Request) {
  try {
    guard(req, 16384);
    const { kind, fields } = enquiry.parse(await req.json());
    await limit(req, 'enquiries', 10);
    await submit(kind, fields);
    return Response.json({ received: true }, { status: 201 });
  } catch (e) {
    return failure(e);
  }
}
