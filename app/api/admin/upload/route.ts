import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { current } from '../../../server/access';
import { check, directory, local, Problem, supabase } from '../../../server/backend';
import { failure, guard } from '../../../server/http';

export async function POST(req: Request) {
  try {
    guard(req, 4000000);
    const user = await current();
    if (!user || user.role === 'sales') throw new Problem('Editor access required.', 403);
    const bytes = Buffer.from(await req.arrayBuffer());
    if (bytes.length > 4000000) throw new Problem('Choose an image below 4 MB.');
    const image = sharp(bytes, { limitInputPixels: 36000000 });
    const { format } = await image.metadata().catch(() => {
      throw new Problem('Invalid image.');
    });
    if (!['jpeg', 'png', 'webp'].includes(format ?? '')) throw new Problem('Use a JPG, PNG or WebP image.');
    const buffer = await image
      .rotate()
      .resize(2000, 2000, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 88 })
      .toBuffer();
    const file = randomUUID() + '.webp';
    if (local) await writeFile(path.join(directory, file), buffer, { mode: 0o600 });
    else
      check(
        (await supabase().storage.from('ijenge-images').upload(file, buffer, { contentType: 'image/webp' })).error,
      );
    return Response.json({ image: '/media/' + file });
  } catch (e) {
    return failure(e);
  }
}
