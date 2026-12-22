import { configured } from './server/backend';
import Home from './home';
import { published } from './server/store';

export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  return <Home online={configured} site={await published()} />;
}
