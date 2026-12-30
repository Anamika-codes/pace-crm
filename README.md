# Pace CRM

[Try the live demo](https://anamika-codes.github.io/pace-crm/) · [Discuss a custom CRM with Anamika](https://anamika-mukherjee.vercel.app/#contact)

A freelancer sends a proposal on Monday. Who needs a call on Wednesday? Pace brings the next follow-up, quoted amount and contact details together on one board.

![Pace sales dashboard showing sample deals in four stages](docs/pipeline.png)

## Try the workflow

1. Open **Follow-ups** and choose **Layer Studio**.
2. Add a note, change **Proposal** to **Won** and save.
3. Return to **Pipeline**. With fresh demo data, won value increases from ₹1,22,000 to ₹1,97,000. These numbers are fictional.
4. Search for Maya, open the deal and inspect the activity history. **Reset demo** restores the original records.

Drag cards between columns on desktop or open a deal and choose a stage on any device. Mark a deal lost to move it into the separate Lost deals view. Contacts are grouped by deal.

## Design and limitations

The dashboard reports totals across all deals, even when the board is filtered. Win rate is won deals divided by all closed deals. Due counts include overdue follow-ups and today’s tasks. Date labels use the visitor’s local calendar.

This is a single-browser demo with fictional data. Changes live in localStorage on the current device. Use sample details only. There is no login, shared database, email sender or background notification service.

## Run locally

Serve this directory with `python -m http.server 8080 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8080). No install or build step is required. Run `node --test tests.test.mjs` with Node.js 24 to check the deal calculations and validation.

The interface uses HTML, CSS and JavaScript modules. Business rules live in `model.mjs`. DM Sans and Lucide licences are included in `assets/`.

