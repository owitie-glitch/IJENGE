# IJENGE Construction Materials

Next.js storefront with a staff dashboard, Supabase Auth, PostgreSQL, Storage and optional local development data.

## Updating the website

Bookmark `/owner` for owner access. If an editor or sales account is active, save your changes, enter your owner credentials and choose **Switch to owner**. This changes the account across tabs in that browser profile. Staff can sign in at `/admin`. Change the initial password and keep your login in a password manager.

- **Products** lets staff add photos, set KES prices and availability, and edit descriptions. Leave the price blank to show “on request”.
- **Categories** controls the product ranges. Move a category’s products before removing it. Existing category links keep the same slug when renamed.
- **Website** controls the homepage introduction, hero, company overview, services, photos and industry descriptions. Owners can also edit contact details, including the WhatsApp destination.
- **Save draft** updates a shared private draft. Preview opens the draft homepage and its embedded catalog. Links out of the preview go to the published site. Publish and Discard affect the whole shared draft. Reload if another editor saved first.
- **Enquiries** lists direct submissions. Update each request to In progress or Closed. WhatsApp conversations stay in WhatsApp. Owners can delete submissions.
- **Overview** counts page views and product preview opens over 30 days. These are event counts and may include repeat visits.
- **Staff** lets the owner create editor and sales accounts, change roles and revoke access. Editors can publish site content. Sales staff can manage enquiries. Give each person their own login.

## Monthly performance reports

Sign in as the owner and choose **Reports**, or open `/owner?tab=reports` directly. The current month opens automatically. An active owner session needs no additional approval. Browser tabs in one profile share a sign-in. To use a separate editor account at the same time, use another browser profile or a private window. Select any previous month and choose **Generate report**. Choose a metric in Daily activity to update the chart, or expand View daily figures for the full table. **Download CSV** exports all recorded product previews, totals, enquiry counts by current status, and the daily breakdown. **Print / Save PDF** uses the browser’s print dialog for a summary with the selected chart and top five products.

Reports use Nairobi dates. Completed months are compared with the full previous month. The current month is compared through the same day of the previous month, or its last day if shorter. Counts reflect recorded activity only. Days before tracking began have no recorded views. Page views can include repeat visitors, and product previews count quick views. Only direct submissions still in the inbox count as enquiries. Deleting a request or changing its status affects regenerated reports. Customer details, WhatsApp messages and sales revenue are excluded.

## Editor signup

In **Staff**, the owner selects **Invite editor**, enters the editor’s email and generates a code. Share it privately with that person at the invited address. IJENGE does not send an automatic email. The editor visits `/admin`, selects **Create account**, enters the invited address and code, and sets their own password of at least 12 characters. Signup opens the dashboard with editor permissions.

Codes expire after 24 hours. A replacement invalidates the previous code. The owner can cancel a pending invitation in Staff. An invitation is consumed when claimed, so issue another if account creation fails. To remove access after signup, use **Revoke access** on the staff account.

## Local development

Use Node 22.13 or newer. Run `npm ci` and `npm run dev`. Without a data connection the storefront uses its bundled catalog and WhatsApp workflow.

For an isolated local dashboard, set `IJENGE_LOCAL=1` in `.env.local`, leave Supabase variables unset, and run `npm run admin:owner -- --local` once. Read the two lines in `.ijenge/local-owner.txt` privately to sign in at `http://127.0.0.1:3000/admin`. This data stays on the development computer. The local store is disabled on Vercel.

## Connecting a new production deployment

1. Apply the SQL files in `supabase/migrations/` in filename order to a dedicated Supabase project. They create the site record, inbox, counters, private image bucket and editor invitations.
2. Configure server-only `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in the production environment. A legacy service role key is also supported. Never expose a privileged key through a public variable or commit credentials.
3. For a new, empty project only, supply the same server variables privately to `npm run admin:owner -- owner@example.org`, substituting the intended owner address. It creates the initial account without sending email and saves the login in `.ijenge/production-owner.txt`. Change the password and remove the temporary login file when done. Existing deployments already have an owner.
4. Deploy with `npm run build` and `npm start` or Vercel. Until the first draft is saved, a new empty site uses the catalog and homepage defaults from `app/site.ts`. Published updates take effect on new page loads without another build.

Use the Supabase project dashboard to manage account recovery. Deleting a listing removes its catalog entry. Previously uploaded files remain in private storage until cleaned up separately. Review contact details, data retention and the website privacy notice before collecting customer requests.

## Checks

Run `npm run build` followed by `npm run admin:audit` to test editing, preview, publishing, role permissions and direct submissions in a temporary local store. Set `CHROME_PATH` if necessary. See [interface checks](UI-AUDIT.md) for public page coverage.
