import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { configured, directory, local, supabase } from '../../server/backend';
import { filename } from '../../server/validation';
import { current } from '../../server/access';
import { published } from '../../server/store';

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const missing = () => new Response(null, { status: 404 });
  if (!configured || !filename.safeParse(file).success) return missing();
  const live = JSON.stringify(await published()).includes('"/media/' + file + '"');
  if (!live) {
    const user = await current();
    if (!user || user.role === 'sales') return missing();
  }
  const blob = local
    ? await readFile(path.join(directory, file))
        .then((b) => new Uint8Array(b))
        .catch(() => null)
    : (await supabase().storage.from('ijenge-images').download(file)).data;
  if (!blob) return missing();
  return new Response(blob, {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': live ? 'public, max-age=86400' : 'private, no-store',
    },
  });
}
