# Discover Peru: launch checklist

Everything needed to take the site from your Mac to a live website, in the order to do it.
Claude will walk you through each step, click by click, when you get to it. You don't need to read ahead.

**Who does what:** **You** = only you can do it (accounts, payments, decisions). **Claude** = code changes. **Together** = Claude guides you while you click.
Tick a box (`[x]`) when a step is done.

Last updated: 15 November 2026

---

## Stage 1 · Content ready to publish

Today almost every listing and plan is a draft. Drafts are hidden on the live site, so this stage decides what visitors will actually see.

- [ ] **You:** Verify the draft listings (hours, prices, addresses), then switch each verified one to published (`draft: false`). Restaurants and cafés come first.
- [ ] **You:** Verify the 12 day plans (Lima, Cusco, Arequipa × history, romantic, solo, nightlife).
- [ ] **You + Claude:** Delete the three placeholder listings: `sample-cafe-lima.md`, `sample-drycleaner-lima.md` and `sample-restaurant-cusco.md`.
- [ ] **You:** Photo permissions. Every photo you supplied (Pinterest, Instagram, restaurant photos) needs a confirmed licence or written permission before it can show. Log each one in `photos-inbox/sources.txt`.
- [ ] **Claude:** Turn on the photos that are cleared: set `imageCleared` per photo, and `PHOTOS_CLEARED` once all your city photos are cleared.
- [ ] **Claude:** Remove uncleared photos from `public/images/` before the first deploy. Files in that folder are published even when a page hides them.
- [ ] **You:** Review Chapter I · Discover (27 destinations, 10 festivals, 13 dishes, 8 traditions: all have bodies, sources and credited Commons photos). Open items: approve or replace the off-list sources (see Claude's audit), and log the photo sources in photos-inbox/sources.txt.

## Stage 2 · Accounts to create (all free unless noted)

- [ ] **You:** Create a **GitHub** account (github.com). Cloudflare deploys the site from here.
- [ ] **You:** Create a **Cloudflare** account (dash.cloudflare.com).
- [ ] **You:** Choose and buy the **domain name**, ideally through Cloudflare Registrar, which sells at cost (a .com is about US$10–11 a year). Buying it there means no extra setup to point it at the site. *Paid.*

## Stage 3 · Put the code on GitHub

- [ ] **Together:** Turn the project folder into a git repository. It isn't one yet.
- [ ] **Claude:** Add a `.gitignore` file so `node_modules`, `dist`, `photos-inbox/` and `reference/` stay on your Mac and are never uploaded.
- [ ] **Together:** Create a **private** GitHub repository and upload the code.

## Stage 4 · First deploy on Cloudflare Pages

- [ ] **Together:** In Cloudflare, go to Workers & Pages → Create → Pages → Connect to Git, and pick the repository.
- [ ] **Together:** Build settings: framework **Astro**, build command `npm run build`, output folder `dist`, plus a Node.js version setting.
- [ ] **Together:** Add the settings the site reads at build time (Cloudflare calls them environment variables):
  - `SITE_URL` = `https://<your domain>`
  - Later stages add `PUBLIC_FORM_ENDPOINT` and `PUBLIC_ADSENSE_CLIENT`.
- [ ] **Together:** Check the free test address (`<project>.pages.dev`) on a phone and on a computer.
- [ ] **Together:** Connect your domain under Custom domains (both `www` and the bare domain).
- [ ] **Claude:** Point the robots.txt sitemap line at the real domain. It still says `discoverperu.example`.

From then on, every change you approve and upload to GitHub goes live automatically within about a minute.

## Stage 5 · Email and the contact form

- [ ] **Together:** Set up **Cloudflare Email Routing**, which is free. Mail to `hello@<your domain>` then forwards to your Gmail.
- [ ] **Together:** Sign up for **Web3Forms** or **Formspree** (both free at small volume). Then set `PUBLIC_FORM_ENDPOINT` so the "Submit a place" form emails you.
- [ ] **Together:** Send a test message through the live form.

## Stage 6 · Get found by Google, Bing and AI assistants

- [ ] **Together:** Set up **Google Search Console**: prove you own the domain (one DNS record in Cloudflare), then submit `sitemap-index.xml`.
- [ ] **Together:** Set up **Bing Webmaster Tools**, which can import from Search Console in one click. Bing also feeds ChatGPT search and Copilot.
- [ ] **Together:** Turn on **Cloudflare Web Analytics** (free, no cookies, so no consent banner is needed for it).
- [ ] **Together:** Check that `/llms.txt`, `/llms-full.txt` and `/ai/content.json` load on the live site. They're already built.
- [ ] **Together:** Run Google's Rich Results Test on one listing page and one plan page.

## Stage 7 · Privacy and ads (once there is real content and some traffic)

- [ ] **You + Claude:** Finish the Privacy page. It's a placeholder today.
- [ ] **Together:** Apply for **Google AdSense**. Google reviews the site, which can take days to weeks, and usually wants real, original content first.
- [ ] **Together:** Set up a **consent banner (CMP)** for visitors from the EU and UK. Google requires one; AdSense offers its own free one ("Privacy & messaging").
- [ ] **Claude:** Add `ads.txt` with your AdSense publisher ID, then set `PUBLIC_ADSENSE_CLIENT`. The ad slots switch on by themselves.

## Stage 8 · Optional: paid listings

- [ ] **You:** A **Stripe** account, with two Payment Links for featured listings and sponsored guides.
- [ ] **Together:** Set `PUBLIC_STRIPE_FEATURED_LINK` and `PUBLIC_STRIPE_SPONSORED_LINK`. Until then, the Advertise page buttons send people to the contact form.

## Stage 9 · After launch: "Plan with AI" (on hold)

This is the full plan, already designed (Phase 2 in Claude's plan file). It runs on Google Gemini's free tier, so it costs nothing.

- [ ] **Together:** Create a Google AI Studio API key **with no billing account linked**, so you can never be charged.
- [ ] **Together:** Set up Cloudflare **Turnstile**, a free bot check that stops abuse.
- [ ] **Claude:** Build the "Plan with AI" button and panel, and the small server function behind them.
- [ ] **You + Claude:** Add a line to the Privacy page saying that questions are sent to Google Gemini.

---

### Running costs at launch

| Item | Cost |
|---|---|
| Domain | about US$10–11 a year |
| Cloudflare Pages, Email Routing, Web Analytics, Turnstile | free |
| GitHub (private repository) | free |
| Contact form service | free at low volume |
| Gemini "Plan with AI" (later) | free tier, no billing account |
