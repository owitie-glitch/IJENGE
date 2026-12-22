import { redirect } from 'next/navigation';
import Home from '../../home';
import { current } from '../../server/access';
import { revision } from '../../server/store';
import styles from '../admin.module.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Private preview | IJENGE', robots: { index: false, follow: false } };

export default async function Preview() {
  const user = await current();
  if (!user || user.role === 'sales') redirect('/admin');
  const { draft, live } = await revision();
  return (
    <>
      <Home site={draft ?? live} />
      <a className={styles.preview} href="/admin">
        {draft ? 'Draft' : 'Live'} preview · Back to admin
      </a>
    </>
  );
}
