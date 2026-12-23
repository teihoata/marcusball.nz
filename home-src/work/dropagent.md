---
summary: Reads invoices and timesheets into a register, and will not call a figure done until a named person has ticked it.
---
## The problem

Small businesses retype supplier invoices and timesheets into spreadsheets. An AI model can read them, but it can also misread a digit and sound sure about it, and a wrong cost in a trusted workbook may not be found for months.

## Who it is for

Small businesses and bookkeepers in New Zealand who keep their registers in Excel.

## What was built

A tray app for macOS and Windows. It watches a folder, reads the text of each document on the computer, asks an AI model to pick out the fields, and checks the arithmetic in ordinary code. It then waits for a person before the row counts as done. The model can be a hosted one or one running on the same computer.

## Decisions

### No automatic confirming

The checks prove that three numbers agree with each other. They cannot prove that the cost belongs to that job, or that the invoice number was the right one on the page. So every document an AI model has read gets one look and one tick from a named person.

**Trade-off:** it is slower than full automation, on purpose. The design notes estimate about 20 seconds for a clean invoice.

### The model reads, code decides

The model is sent the document's text and the reading rules. It never sees file names, supplier lists, job lists or the register. Matching and arithmetic happen afterwards, in code.

**Trade-off:** the model cannot use the supplier list to rescue a badly read name. Those documents go to a person.

### The register belongs to the app

DropAgent rewrites the whole workbook each time it saves and keeps ten rolling backups. Choices are made in the app and never read back from Excel.

**Trade-off:** people cannot fix a row in the spreadsheet they are already looking at. In return, a change always has a name attached to it.

## Where it stands

A work in progress with no public download. The source is not public.

TODO(owner): say whether anyone is using DropAgent on real invoices yet, and whether that may be public.
