import { z } from 'zod';
import { monthlyReport } from '../../server/reports';
import { addMember, changePassword, changeRole, current, logout, members, signIn } from '../../server/access';
import { Problem } from '../../server/backend';
import { failure, guard } from '../../server/http';
import { limit, revision, save, updateEnquiry } from '../../server/store';
import { login, signup, siteSchema, staff } from '../../server/validation';
import { cancelInvitation, invitations, inviteEditor, registerEditor } from '../../server/invitations';

export async function POST(req: Request) {
  try {
    guard(req, 1600000);
    const input = await req.json();
    const action = input.action;
    // A login form left open in another tab must not replace a signed-in dashboard.
    // Check before registration so an unused invitation stays valid.
    if ((action === 'login' || action === 'signup') && await current()) {
      throw new Problem('This browser is already signed in. Sign out first or use another browser profile.', 409);
    }
    if (action === 'signup') {
      await limit(req, 'signup', 10);
      const { email, password, code } = signup.parse(input);
      await registerEditor(email, password, code);
      await signIn(email, password);
      return Response.json({ ok: true });
    }
    if (action === 'login' || action === 'ownerLogin') {
      await limit(req, 'login', 15);
      const { email, password } = login.parse(input);
      if (action === 'ownerLogin') {
        const active = await current();
        if (active && (active.role === 'owner' || active.id !== input.switchFrom)) {
          throw new Problem('The signed-in account changed. Refresh the owner page to continue.', 409);
        }
      }
      await signIn(email, password, action === 'ownerLogin');
      return Response.json({ ok: true });
    }
    if (action === 'logout') {
      await logout();
      return Response.json({ ok: true });
    }
    const user = await current();
    if (!user) throw new Problem('Sign in again to continue.', 401);
    if (action === 'report') {
      if (user.role !== 'owner') throw new Problem('Owner access required.', 403);
      return Response.json({ report: await monthlyReport(input.month) }, {
        headers: { 'Cache-Control': 'private, no-store' },
      });
    }
    if (action === 'invite' || action === 'cancelInvite') {
      if (user.role !== 'owner') throw new Problem('Owner access required.', 403);
      const code = action === 'invite' ? await inviteEditor(login.shape.email.parse(input.email)) : undefined;
      if (action === 'cancelInvite') await cancelInvitation(z.uuid().parse(input.id));
      return Response.json({ code, invitations: await invitations() }, { headers: { 'Cache-Control': 'no-store' } });
    }
    if (action === 'password') {
      await changePassword(user, z.string().min(12).max(128).parse(input.password));
      return Response.json({ ok: true });
    }
    if (action === 'staff' || action === 'role') {
      if (user.role !== 'owner') throw new Problem('Owner access required.', 403);
      if (action === 'staff') {
        const { email, password, role } = staff.parse(input);
        await addMember(email, password, role);
      } else {
        await changeRole(z.uuid().parse(input.id), z.enum(['editor', 'sales', 'revoked']).parse(input.role));
      }
      return Response.json({ members: await members() });
    }
    if (action === 'enquiry') {
      if (user.role === 'editor') throw new Problem('Sales access required.', 403);
      const status = z.enum(['New', 'In progress', 'Closed', 'delete']).parse(input.status);
      if (status === 'delete' && user.role !== 'owner') throw new Problem('Owner access required.', 403);
      await updateEnquiry(z.uuid().parse(input.id), status);
      return Response.json({ ok: true });
    }
    if (user.role === 'sales') throw new Problem('Editor access required.', 403);
    const record = await revision();
    if (input.revision !== record.revision)
      throw new Problem('Changes were saved in another session. Reload before continuing.', 409);
    if (action === 'draft') {
      const site = siteSchema.parse(input.site);
      if (user.role !== 'owner') site.company = (record.draft ?? record.live).company;
      record.draft = site;
    } else if (action === 'publish' && record.draft) {
      if (user.role !== 'owner' && JSON.stringify(record.draft.company) !== JSON.stringify(record.live.company)) {
        throw new Problem('Only the owner can publish updated contact details.', 403);
      }
      record.live = record.draft;
      record.draft = null;
    } else if (action === 'discard') record.draft = null;
    else throw new Problem('Save a draft first.');
    return Response.json({ content: await save(record) });
  } catch (e) {
    return failure(e);
  }
}
