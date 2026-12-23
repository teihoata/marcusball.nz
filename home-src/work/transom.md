---
summary: Answers the phone, texts and email for a property management office, and hands over to a person at the right moments.
---
## The problem

Property managers are interrupted all day, and the calls that matter most tend to arrive after hours. An owner's enquiry goes cold, or a tenant's leak waits until morning because nobody picked up.

## Who it is for

New Zealand residential property management agencies that keep their records in MRI Palace. Their tenants, owners and tradies use it too, mostly without needing to know its name.

## What was built

One assistant across phone, text and email, with a dashboard for the office. It replies to enquiries, books appraisals, takes fault reports (including from a QR code at the property) and follows each repair through. Tradies can apply on a public page. Once staff approve them they join the agency's directory, and each job they are given comes with a private link to accept it, set a time or mark it done. A watchdog checks every five minutes that messages and syncs are still working.

## Decisions

### Read the record system, never write to it

Transom can read from Palace. The code has no method for changing anything there.

**Trade-off:** someone at the agency still types the work order in by hand, from a checklist Transom prepares. That is slower, and it means a mistake by the assistant cannot damage the records.

### Fixed rules go before the model

Emergencies and refusals are handled by plain rules before any AI model sees the message. It will not approve an application, a quote or spending, give tenancy-law advice, or state a rent.

**Trade-off:** rules are blunt. They need steady tuning so that a barbecue is not treated as a house fire.

### Suggest a tradie and show why

Suggestions are ranked by recorded trade, service area and, for emergencies, after-hours cover, each with its reasons. It is a set of rules, not a trained model. For routine jobs a property manager makes the choice.

**Trade-off:** sometimes the honest answer is that nobody matches. It says so, and does not fall back to the first name on the list.

## Where it stands

In pilot preparation. A pilot with one New Zealand agency is planned to start in January 2027. The main jobs have been rehearsed from start to finish with sample data. As of the launch review on 08/12/2026, no real text, email, phone call or live Palace connection had been tested. There is no public demo or sign-up, and the source is not public.
