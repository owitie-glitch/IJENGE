import { guard, failure } from '../../server/http';
import { limit, published, increment } from '../../server/store';
import { slug } from '../../server/validation';

export async function POST(req: Request) {
  try {
    guard(req, 256);
    const { product } = await req.json();
    await limit(req, 'views', 180);
    if (!product) await increment('pages');
    else if ((await published()).products.some((p) => p.slug === slug.parse(product)))
      await increment('product:' + product);
    return new Response(null, { status: 204 });
  } catch (e) {
    return failure(e);
  }
}
