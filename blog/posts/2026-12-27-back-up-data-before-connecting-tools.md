---
title: How to back up your data before connecting new tools
description: Export every system the new tool can change, include attachments and settings, then prove you can restore a record. A practical checklist for small offices.
tags: data, integrations, spreadsheets, GDPR
---

Before you connect a new tool, export a dated copy of every system it will be able to change, store that copy somewhere the new tool cannot reach, and check that you can open it and put one record back. If you have never tried restoring from it, you do not yet know whether it is a backup.

This is far easier before the connection goes live than after something has gone wrong.

## Why does a new connection put data at risk?

A person who makes a mistake usually makes it once, and often notices. A connection that has been set up wrongly makes the same mistake on every record it touches, and may do so before anyone looks.

The common problems are ordinary ones. Two fields are matched the wrong way round, so delivery addresses overwrite billing addresses. An empty field in one system wipes a filled one in the other. A first sync creates a second copy of every customer.

## Isn't cloud software backed up already?

Usually the provider does keep backups, but mainly to protect its own service against failure. That does not always mean it will bring back the forty contacts your new integration overwrote on Tuesday.

Look in the help pages, or ask support, for answers to these questions:

- Can we restore a single record, or only the whole account?
- How long are deleted items kept, and does the same apply to edited ones?
- Is there a change history showing the old value?
- Can we do the restore ourselves, and is there a charge?

A sync is not a backup either. If a file is deleted or damaged in a synced folder, the change is normally copied everywhere else too. Version history helps, but check how far back it goes.

## What should you export?

Start with a list of the systems the new tool will connect to. For each one, note whether it will only read data or also change it. The ones it can change come first. Then ask what happens further along: if the tool updates your CRM and your CRM updates your email list, the email list belongs on the list too.

For each system, try to save:

- **The records:** customers, products, orders, invoices, open tasks.
- **The ID numbers:** the system's own internal number for each record. Without it, matching an old row to the right customer becomes guesswork.
- **Notes and history:** these are often left out of a standard export.
- **Attachments:** signed documents, photos and PDFs commonly need a separate download.
- **Settings:** templates, price rules, custom fields, user permissions and existing automations. If these cannot be exported, take screenshots.

For a spreadsheet, save a full copy of the workbook and not only a CSV. A CSV file holds the values from one sheet, and loses formulas, formatting and the other tabs.

## How do you check that the export is complete?

Do not trust a file just because it downloaded. Four checks catch most problems:

1. **Compare the counts.** If the system shows 1,840 customers and the file has 1,000 rows, the export was probably cut off at a limit or a filter was switched on.
2. **Open a few records you know well.** Pick a long-standing customer, a recent one and one with a complicated history.
3. **Look at special characters.** Names such as Lūža, Müller or O'Brien should read correctly.
4. **Check leading zeros and long numbers.** Opening a CSV directly in Excel can strip the zero from a phone number or shorten a long reference. The file itself may be fine, so do not save over it. Import the column as text instead.

## How do you test a restore?

Create a test customer, export it, change a few of its details, then try to bring back the original using only your export.

You may find that importing creates a new record instead of updating the old one, or that notes cannot be imported at all. That is useful to know now. It tells you which data needs extra care, and whether the new tool should be allowed to change it at all.

## Where should the copy be kept, and for how long?

Keep it apart from the systems being connected, in a place the new tool has no access to. Put the date and system in the file name, and make the file read-only if you can.

Remember what is in it. A customer export is personal data in one easily copied file. Limit who can open it, use encrypted storage, and do not send it around by email. Decide on a deletion date when you create it, for example once the connection has run reliably for an agreed period. Accounting records may have their own legal retention rules, so ask your accountant about those. Our post on [GDPR checks before connecting tools](/blog/gdpr-checks-before-connecting-tools) covers the wider questions.

## What should happen on the day you connect?

Take a fresh export just before switching on, because last week's copy is missing last week's work. Then:

- Start with read-only access if the tool offers it.
- Connect a handful of records first, and compare them with the export.
- Choose a quiet time, with someone available who knows the data.
- Write down when the connection was switched on, so you can tell which changes came after it.
- Make sure someone knows how to switch it off.

If something looks wrong, stop the connection before you repair anything. Otherwise it may overwrite your corrections. Be careful about restoring everything at once, too: that would also remove the genuine work people have done since the export. Fixing only the affected records is often safer.

## When is a full backup more than you need?

If the new tool can only read your data, a mistake in it should not damage your records, so a recent routine export may be enough. The same goes for a small list you could retype in an hour. Spend the effort where a tool can edit, delete or send.

The export also has a second use. It shows whether you could leave a system if you had to.

If you are planning a connection and are unsure what it could change, you can [book a short call with Swiftrix](https://cal.com/swiftrix) and talk it through.
