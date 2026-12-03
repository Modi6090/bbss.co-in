# BBSS & Co. website

This static site uses Node.js to generate HTML and requires no npm install. Shared templates live in `src/ui.mjs`, route content in `src/pages.mjs`, and firm and tool data in `src/content.mjs`. It uses self-hosted Inter, Lucide SVGs, and the Framer Motion DOM Mini browser build for scroll reveals. Third-party notices are in `public/assets/vendor/`. The architectural WebP images are cropped from the earlier supplied reference, which stays outside the published output.

## Run locally

Use Node.js 20 or later.

```bash
npm run dev
```

Open http://127.0.0.1:4173. Restart the server after editing templates or assets so it rebuilds the output. Run `npm test` to build and verify GST arithmetic, internal destinations, and SEO configuration.

## Deploy

Confirm the firm's public domain and contact details before publishing. Set the canonical origin when building, replacing the example with the confirmed HTTPS origin.

```bash
SITE_URL=https://example.com npm run build
```

Upload `dist/` to a static host that serves directory indexes and supports HTTPS. Configure the host to use `404.html` for missing pages. Cache HTML with revalidation. Cache CSS, JavaScript, and WebP assets with a short lifetime plus ETags because their filenames are stable. Without `SITE_URL`, the build omits canonical links and asks crawlers to stay out.

## Firm content

`src/data/firmData.mjs` contains the identity, partner profiles, service scopes and office addresses from **BBSS_Co_Firm_Profile_Updated (1).pdf**. The partner portraits under `public/assets/partners/` were extracted from that PDF and converted to WebP. Years in practice and experience are the figures reported in the profile. The profile lists `bbsss.co.in`. Confirm that the domain resolves and points to the intended host before enabling indexing.

The profile provides office addresses and a website but gives no email or telephone. The contact form prepares a copyable draft in the browser. The office cards link to directions with the profile addresses. Review privacy and terms against the actual hosting and firm policies before publishing.

## Browser acceptance checks

1. Open the local URL in Chrome. Use DevTools device mode at widths of 1440, 1024, 768, 430 and 375 pixels. Use the Command Menu’s **Capture full size screenshot** at each width. Compare against the latest mockup once it is available. Check horizontal overflow, hero crop and readability, statistics strip alignment, and the footer layout.
2. Keyboard-tab through the header and use Enter and Escape to test dropdowns. Repeat the navigation using the mobile Menu button. Follow a service card, partner card, office action and article link.
3. In GST Calculator, enter 1000 at 18% exclusive and check ₹1,000.00, ₹180.00 and ₹1,180.00. Enter 1180 at 18% inclusive and expect the same breakdown. Verify that invalid input is rejected.
4. On Document Checklist, select a few items, change categories and return to confirm progress is retained within the page. Use **Print or Save PDF** and check the active list in print preview. Reload and confirm progress clears.
5. Test category filtering and search, including a query with no results. Open an official portal, test the contact form's required fields and check that a valid enquiry generates a copyable draft. Verify service and partner prefills from their detail pages.
6. Inspect the browser console and Network panel. Test reduced motion in DevTools and run Lighthouse on the homepage and a tool route.
