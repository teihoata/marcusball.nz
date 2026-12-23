---
summary: Plans a wedding around the one sheet everybody works from on the day, the running order.
---
## The problem

Wedding planning spreads across spreadsheets, vendor emails and a group chat. On the day, everyone needs the same short answer: what happens when, where, and who is looking after it.

## Who it is for

Couples planning a wedding in New Zealand, and in time the vendors they hire.

## What was built

A planner that starts with an editable order of the day and hangs everything else from it: budget and deposits, guests and replies, a shortlist of vendors, a printable run sheet and a digital invitation. A planning assistant can draft or change parts of the plan from a plain-language request. Vendors have their own portal for enquiries, bookings and packages.

## Decisions

### Build the whole thing around the running order

The day is the structure of the product and of its design. Pages are laid out like a printed order of service, with times down the margin.

**Trade-off:** it suits a couple who already have a rough day in mind. Someone who only wants a checklist or a mood board has to come at it sideways.

### Let people start before they sign up

A draft plan is kept for a visitor without an account, and joins their account if they make one.

**Trade-off:** the site has to look after plans that belong to nobody yet, and take care that opening a shared link never replaces a visitor's own draft.

### Demo listings that cannot be contacted

The directory shows real New Zealand businesses, taken from their public websites and marked as demo listings. They have no contact details, no ratings and no enquiry button, because those businesses have not joined.

**Trade-off:** a couple can shortlist them but not book them, so the directory is less useful until vendors sign up.

## Where it stands

A work in progress, free while it is new. There is a finished sample plan to click through. The source is not public.

TODO(owner): say whether any vendors have joined, and whether deposits are taken for real or only in test mode.
