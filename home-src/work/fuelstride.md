---
summary: Puts training, meals and the grocery shop in one plan, using health data the phone already holds.
---
## The problem

A training plan, a meal plan and a shopping list affect each other every day, but they tend to live in separate apps. The workout data that should connect them is scattered across a watch maker's app, a ring's app and the phone.

## Who it is for

People in New Zealand who train and cook for themselves. It uses kilojoules, New Zealand dollars including GST, and nutrition targets published for Australia and New Zealand.

## What was built

Two native apps, one in SwiftUI for iOS and one in Jetpack Compose for Android, and a TypeScript server with a Postgres database. The apps read Apple Health or Health Connect. An AI coach on the server drafts training plans, meal plans and grocery lists from that data, once the person has agreed to it being used that way.

## Decisions

### Read the phone's health store first

Apple Health and Health Connect already hold what many watches and rings write. Reading there needs no approval from each manufacturer.

**Trade-off:** the apps see only what those stores hold. Separate cloud connectors are still needed for the rest, and each one has its own terms to obey. Strava's API terms, for example, rule out using its data with AI, so data fetched that way is for display only.

### The coach proposes, a person accepts

Nothing the coach writes changes an active plan. It creates a proposal, ordinary code checks it first, and the person accepts or rejects it.

**Trade-off:** there is an extra tap every time, and no plan that quietly adjusts itself overnight.

### No scraping supermarket prices

No New Zealand supermarket offers a price feed, and their terms forbid copying. Fuelstride uses the person's own receipts and entered prices, with Stats NZ national averages as labelled estimates.

**Trade-off:** a new user's grocery total is a rough estimate until they have scanned a few receipts.

## Where it stands

Version 0.2.0. The source is public under the MIT licence and the server is running, but neither app is in an app store yet. The privacy policy and terms are published drafts that a lawyer has not reviewed.
