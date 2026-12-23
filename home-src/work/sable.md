---
summary: A directory for independent adult companions in New Zealand, with identity checks and a safety check-in.
---
## The problem

Sex work has been decriminalised in New Zealand since the Prostitution Reform Act 2003. Independent workers still need somewhere to list, a way to show they are who they say they are, and a way for someone to notice if a booking goes wrong.

## Who it is for

Independent providers aged 18 and over, and the adults who book them. It is not an agency and does not employ anyone.

## What was built

A web app that can be installed to a phone's home screen. It has searchable profiles, a verification queue reviewed by an administrator, booking requests and private messages. Providers can start a timed check-in before a booking. If they do not check back in, the app emails the contacts they chose and flags it to the site's safety team.

## Decisions

### A directory, not a middleman

Sable takes no commission and does not hold money between a client and a provider. The plan is for income to come from provider listings.

**Trade-off:** it has to be useful enough for providers to pay for later. Paid placement is paused during launch, so for now it earns nothing from ranking.

### Warnings that do not store the phone number

Verified providers can warn each other about a bad experience. The identifier is stored as a keyed hash with a masked hint, and an administrator reviews each report before it is shared.

**Trade-off:** only an exact match is found, after tidying the format. Someone who changes their number will not be recognised.

### Say what the check-in cannot do

Sable emails contacts. It does not send text messages, and the check-in page says so.

**Trade-off:** a contact with only a phone number is not reached automatically. A safety feature that overstated itself would be worse.

## Where it stands

The site is online and described as free during launch. The source is not public.

TODO(owner): confirm whether real providers are listed yet, or whether this is still a preview.

TODO(owner): the site's footer says the legal entity name is to be confirmed. Settle that before this page goes public.
