# Things the owner tests (the list)

Some things cannot be tested in the cloud: real phones, cameras, Bluetooth,
payments with a real card, how something feels. Builders add here what must be
tried by a person; the owner tests them in **rounds** (to save app builds and
time), not after every PR.

## What to do when the owner says "test now"
1. Open the newest version: the live site (zenacel.com, after T-10) or the
   preview link Cloudflare posts on the pull request, on your phone and laptop.
2. Go through the list below, top to bottom. Note what worked, what did not,
   with screenshots or the app's "Share report" if it has one.
3. Send everything in one message: `Build next: test reports`.

## The list (next round)
| # | Added by | What to try (exact steps) | Result |
| --- | --- | --- | --- |
| 1 | Builder-003 (T-03) | On your phone, open the preview link. The top bar stays at the top when you scroll and shows only "Contact". Tap "Contact" and the Zenacel logo: nothing breaks. On a laptop, point at "Start a project": the line under it grows. Tab through the page with the keyboard: every link gets a thin square outline. | |
| 2 | Builder-004 (T-04) | Open the preview on your phone and laptop. The logo on the first screen draws itself in about 4 seconds: dots appear, then six lines. Faint dots fill the background and a few short lines glide across them. On the phone the logo sits under "Start a project". Then turn on "Reduce motion" (iPhone: Settings > Accessibility > Motion; Android: Settings > Accessibility > Remove animations) and reload: the logo appears already finished and nothing moves. | |
| 3 | Builder-005 (T-05) | Scroll down past the first screen on your phone and laptop. You should see What, Services (four rows), Why (three big words, each with a white box) and Process (four steps: four columns on a laptop, one under another on a phone). Read the words: they should match what you agreed in DESIGN.md. Tap "Services" in the laptop menu: the page scrolls there and "Services" turns white. | |
| 4 | Builder-007 (T-06) | Open the preview on your phone and laptop and scroll to the end. Tap a question under FAQ: it opens and the "+" turns into a cross; tap again to close. In Contact, tap Send with the fields empty: you are told to add a name and a valid email. Fill Name and Email (any fake ones) and tap Send: it says the form is not connected yet and gives hello@zenacel.com. Nothing is sent. Tab through the form: each field and Send get a thin square outline. | |
| 5 | Builder-008 (T-07) | On your phone, open the preview link and tap "How we use your details" next to Send (or "Privacy" at the bottom). Read the whole page slowly: every sentence must be true for how you work (for example no marketing email, 12 months kept). Then add /nope to the address: you should see "Page not found" with the header and a link home. (This works from T-14 on: on its preview link, and on the live site once T-14 is merged. Older versions show a blank page.) Also try /privacy without the final slash: the address changes to /privacy/ and the page opens. | |
| 6 | Builder-011 (T-09) | On your laptop, open the preview link: the browser tab shows the white Zenacel mark on black. Add /og-image.png to the address: that is the picture people see when they share the link (black, "Software built around your business." on the left, the logo drawing on the right). Is it right? On an iPhone, Share > Add to Home Screen: the icon is the white mark on black. Sharing the link in WhatsApp or LinkedIn shows the picture only after T-10 (zenacel.com connected). | |
| 7 | Builder-012 (T-10) | After following `docs/product/DOMAIN_SETUP.md` (connect zenacel.com): on your phone and laptop open https://zenacel.com (padlock, the site), type http://zenacel.com and www.zenacel.com (both end at https://zenacel.com), open zenacel.com/nope ("Page not found"), send https://zenacel.com to yourself in WhatsApp (the black share picture appears), and open the newest PR preview link (still works). | |
| 8 | Builder-013 (T-12) | After following `docs/product/WEB_ANALYTICS_SETUP.md` and one live build: open the live site on your phone two or three times, then in Cloudflare open Web Analytics → zenacel.com: visits appear within a few minutes. Open a PR preview link: those visits do not appear. Read the new "Visitor counts" row on /privacy: is it true and clear? | |
| 9 | Builder-014 (T-11) | After `TURNSTILE_SETUP.md` and `RESEND_SETUP.md` (with the inbox saved) and one live build: on your phone fill the form with your own details and tap Send. The message says it was sent; an email from "Zenacel website" arrives within a minute; Reply goes to the address you typed. Before the inbox is saved, Send still says "not connected yet". | |
| 10 | Builder-015 (D-0009) | On your phone, on the preview link of the "hide contact email" PR (or the live site after it merges): hello@zenacel.com appears nowhere: not in Contact, not in the footer (it says "Start a project"), not on /privacy (the Contact row links to the form). Send yourself one more test message: it still arrives. | |
| 11 | Builder-016 (D-0010) | On your phone and laptop, in Contact: the Phone row shows the Indian flag and "India (+91)". Pick another country: the flag changes. Try typing letters in the number: they do not appear. Type more than 10 digits for India: it stops at 10. Pick UAE: it stops at 9. Type 9 digits for India and tap Send: it asks for a valid phone number. Type your real 10-digit number and send a test message: the email in Gmail shows "Phone: +91 …". | |
