---
summary: Rebuilds one photo out of hundreds of your own, at a size and resolution worth framing.
---
## The problem

A photomosaic only means something when the small pictures are yours. That means handing a whole photo library to a program, and then getting back a file sharp enough to print at frame size, not just to look at on a phone.

## Who it is for

Someone making a present or a print from family photos, who would rather not upload them. The command-line version is for people who want finer control.

## What was built

A browser studio: choose a main photo, add the tile photos, tune the look with a live preview, export. The default print is 40 × 50 cm at 300 DPI, which is 4724 × 5906 pixels. There is also a Node.js command-line tool that can bring in photos from a Synology NAS or a shared Google Photos album.

## Decisions

### The photos stay in the browser

Reading, matching and exporting all happen on the visitor's own device. There is no account and no upload step.

**Trade-off:** the device sets the limits. A very large print can be more than a phone can make, and HEIC files open only in browsers that support them.

### Spread the photos out, even when the colour is worse

Each tile is compared with its spot in the main photo as a 3 × 3 grid of colours. The matcher then adds a penalty for photos already used often, and a bigger one for a photo that sits close by.

**Trade-off:** a spot does not always get its closest colour match. Without the penalties a handful of useful photos would repeat all over the picture. A light blend of the main photo over the tiles makes up some of the difference, and it can be turned down.

### Plain files, no build step

The studio is HTML, CSS and JavaScript modules with no dependencies, so any static host can serve it.

**Trade-off:** small jobs a library would normally do, such as writing ZIP files and stamping the print resolution into a JPEG, are written and maintained by hand.

## Where it stands

The studio is live and the source is public under the MIT licence. As of 23/12/2026 the repository is ahead of the hosted page: importing straight from a shared Google Photos album needs a small relay server, and the hosted page does not have that yet. The relay also leans on a page Google could change without warning, so the ZIP download route stays.
