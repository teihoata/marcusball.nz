---
summary: A learning game for six and seven year olds with no ads, no accounts and no way to lose.
---
## The problem

Learning games for young children can come with ads, accounts or a screen that says you lost. This one had to do without all three, follow what a New Zealand classroom teaches, and use te reo Māori as part of the day and not as an extra.

## Who it is for

Kiwi kids. Year 2, ages 6 to 7, is the default, and packs for Years 1, 3 and 4 are included. The other audience is the grown-up who has to be comfortable handing over the tablet.

## What was built

A small 3D island where each building is a doorway: maths, reading, te reo Māori and world studies, a Japanese dojo, a playground and a sticker book. Sensei, the capybara, says every instruction aloud, so a child who cannot read yet can still play.

## Decisions

### Nobody fails

A wrong answer gets encouragement. After two misses there is a hint, and after three Sensei shows how it is done.

**Trade-off:** there is no score to chase or to show off. How a child is doing has to be worked out quietly and shown to the grown-up instead.

### Nothing leaves the device

No accounts, no analytics, no ads. Progress is saved on the device and nowhere else.

**Trade-off:** progress does not follow a child to another tablet unless a grown-up exports a backup and imports it. It also means there are no usage figures to learn from.

### One game, wrapped three ways

The game is written once in plain JavaScript with Three.js. The browser runs it directly, and thin Android and iOS shells run the same files.

**Trade-off:** it has to be careful with heat and battery in a way a native game might not. The island slows down and then stops drawing when nobody is touching it.

## Where it stands

It is playable in the browser now, and still being built and tested. The phone apps are not in any app store. The recorded te reo Māori voice still needs a review by a native speaker. The source is not public.
