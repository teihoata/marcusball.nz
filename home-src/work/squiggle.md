---
summary: Turns a doodle or a photo into a solid that a 3D printer will accept, without sending the picture anywhere.
---
## The problem

A drawing is flat and a printer needs a closed solid. Getting from one to the other usually means learning a modelling program, or uploading a child's picture to somebody else's server and paying per model.

## Who it is for

Anyone with a 3D printer and a picture: a kid's drawing, a sticker, a logo, a pet. No modelling experience is assumed.

## What was built

A web page and a command-line tool that share one pipeline. They separate the subject from its background, trace the outline, build a mesh and check it, then save an STL, 3MF or OBJ file.

| Style | What comes out |
|---|---|
| Figurine | A puffy, flat-backed toy standing on a plinth |
| Flat cutout | A sign, stencil or keychain outline |
| Relief plaque | The picture's shading as a shallow carving |
| Lithophane | A curved panel that shows the picture when lit from behind |

A second route, the toy maker, redraws the subject and builds a full-round figure. It needs a separate local service and a desktop graphics card.

## Decisions

### A puffed outline, not a sculpture

The everyday styles inflate a silhouette. They do not guess what the back of a dinosaur looks like, so the work is quick enough to run in a browser tab and the result is predictable to print.

**Trade-off:** the back is flat. Anyone hoping for a fully sculpted character from these styles will be disappointed.

### The heavy models stay at home

The toy maker runs on the owner's own machines. Some of the models it relies on carry licences that limit how they may be used, and it needs a graphics card a web page cannot assume.

**Trade-off:** the public page cannot offer it. It says the toy service is offline and falls back to the browser styles.

### Check the mesh before offering the file

Every model gets a print report: is it watertight, does it fit the bed, is anything floating, how much filament will it take.

**Trade-off:** a clean report is a statement about geometry. It is not proof that a particular printer will get through the job.

## Where it stands

The browser styles work on the live site today. The toy maker works only where its local service is running, so on the public page that button leads to an "offline" message. The source is not public.
