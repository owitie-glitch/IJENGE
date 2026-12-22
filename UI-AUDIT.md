# IJENGE interface and accessibility audit

Reviewed on 21 December 2026 in Chrome and Playwright WebKit on macOS. The review covers the homepage, all-products catalog, 14 category pages and call booking. The main tasks were finding a material, requesting a quote and preparing a call request.

## Findings and changes

| Area | Finding | Change |
| --- | --- | --- |
| Reading | Some secondary text measured 7px. On light backgrounds the orange headings and small labels had poor contrast. | Body copy now defaults to 16px, with a separate scale for headings and labels. Light panels use darker orange and charcoal. Manrope, Barlow Condensed and DM Mono load from the app. |
| Navigation | Repeated controls came before the main content. Keyboard users could leave the menu open over the next section. | A skip link leads to the main landmark. The mobile menu closes on Escape, outside interaction or focus leaving the menu. Focus returns to the toggle on Escape. |
| Product discovery | Visitors had to pass 18 products to reach the categories. Arrows also appeared beside static list items. | An expandable index above the products links to all 14 ranges. Static benefit lists no longer use action arrows. |
| Layout | Long titles and controls competed for space on narrow screens. Industry cards overflowed when text was enlarged. | The grids reflow as space changes. Forms use a single column on phones. Product actions align at the bottom of cards. |
| Accessible names | The initial homepage scan flagged 12 product and industry controls whose visible text differed from their accessible names. | Controls use their visible wording. Decorative counters and redundant images stay out of accessible names. |
| Motion and focus | Entrance effects, hover motion and smooth scrolling could compete with navigation. | Short transitions run when motion is allowed. Reduced motion disables animations, transitions and smooth scrolling. Focus rings and forced-color styles cover interactive controls. |
| Forms | Browser validation bubbles covered nearby labels. Errors could disappear before the visitor corrected them. | Invalid fields have persistent messages linked with aria-describedby and aria-invalid. Focus moves to the first invalid field. Editing a prepared request clears the previous draft. |
| Keyboard focus | Opening an industry card scrolled the panel into view but left keyboard users tabbing through unrelated cards. After preparing a quote the next link opened an empty chat. | Opening an industry card focuses the named details panel. Tab reaches its action. Escape and Close return to the selected card. Both forms focus the prepared WhatsApp link and expose its instructions as a description. |
| Decorative icons | The mobile homepage accessibility tree exposed 46 unnamed images alongside the actual photos and logos. | Decorative SVGs are hidden from assistive technology. The content photos and logos retain text alternatives. |
| Text spacing | Increasing letter and word spacing pushed the mobile homepage and catalog titles past their available width. | The mobile type scale leaves room for wider spacing and wrapping. |

## Verification

The production build passed. All 59 responsive checks passed, with no broken images, horizontal overflow or undersized controls reported in the sampled layouts. All 84 axe-core scans returned zero violations across 42 checks in Chrome and 42 in Playwright WebKit. The keyboard, motion and text-size checks passed.

- Vercel Agent Browser was used to inspect screenshots and interactions at desktop, tablet, portrait phone and landscape sizes.
- The responsive suite exercises 59 page and viewport pairs. It checks status codes, horizontal overflow, failed images, mobile navigation, product selection and WhatsApp draft contents. It records small controls for review.
- The accessibility suite runs axe-core at 1366px and 390px, including the open category index, mobile menu, industry panel, invalid forms and prepared drafts. It also checks keyboard focus, reduced motion, forced-color navigation in Chrome, 320px reflow, increased text spacing at 320px and 390px, and a 200% root font size on representative pages.
- On this Mac, WebKit skipped links with plain Tab. The keyboard test uses Option-Tab for full navigation when that preference is active.
- The form checks use test values and inspect draft links without sending messages.

Run the app locally, then use these commands in another terminal. Set `CHROME_PATH` if Chrome is installed in a custom location.

```sh
AUDIT_ORIGIN=http://127.0.0.1:3000 npm run responsive:audit
AUDIT_ORIGIN=http://127.0.0.1:3000 npm run accessibility:audit
npx playwright install webkit
AUDIT_BROWSER=webkit npm run accessibility:audit
```

## Remaining manual checks

Test the primary flows with VoiceOver on iOS and TalkBack on Android, including the handoff to WhatsApp. Check text over photography again whenever images change. Automated checks cannot establish full WCAG conformance.

The quote and callback forms prepare WhatsApp drafts. Customers must choose to send them. The footer lets visitors request a privacy policy by email. A published policy still requires owner-provided content.
