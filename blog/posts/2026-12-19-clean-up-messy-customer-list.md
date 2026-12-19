---
title: How to clean up a messy customer list before automating
description: Back up the list, agree what one record means, fix the fields your automation will use, merge duplicates with care, then stop the mess coming back.
tags: data entry, spreadsheets, customer data, automation
---

To clean up a messy customer list, make a backup, agree what one row stands for, then fix only the fields your automation will rely on, usually the name, email, status and a customer number. Merge duplicates after that, not before, and change how new customers are added so the mess does not return.

## Why does a messy list matter more once you automate?

A person working from a bad list makes small corrections without noticing. They know that "J. Murphy" and "Murphy Joinery" are the same customer, and that the address in the notes column is the right one.

An automation knows none of this. It reads what is in the cell and acts on it. A duplicate becomes two reminders to the same customer. An old email address becomes an invoice nobody received. A blank status becomes a message to someone who left two years ago.

So the list needs to be reliable in the places the automation will look.

## What should you do before changing anything?

Three things, in this order:

1. **Save an untouched copy.** Export the whole list with today's date in the file name, and store it somewhere with the same access limits as the original. Work on a second copy.
2. **Find out where else the list lives.** The accounting package, the webshop, the email tool and someone's phone may each hold their own version. Decide which one is the main list.
3. **Agree a short freeze or a change log.** If colleagues keep editing the old list while you clean the copy, their changes will be lost. Either pause edits for a day or have people note them down.

## What does one row stand for?

This is the question most clean-ups skip. Is a row a company, a person, or a delivery address? In many lists it is all three, depending on who typed it.

Pick one and write it down. For a business selling to other businesses, a sensible choice is one row per company, with contacts and delivery addresses kept in separate lists that refer back to it. For a clinic or a shop selling to individuals, one row per person usually works.

Then give every row a customer number that never changes. Names change, emails change and companies move. If your accounting software already assigns one, use that.

## Which fields should you fix first?

Start from the task you want to automate and list what it needs. Payment reminders need a billing email and a customer number, for example. Ignore the rest for now.

For each field that matters, choose one format and apply it throughout:

- **Email:** one address per cell, no names or comments beside it. Put second addresses in their own column.
- **Phone:** one format with the country code, stored as text so the spreadsheet does not remove a leading zero or plus sign.
- **Status:** a short fixed list, such as active, inactive and do not contact. Use a dropdown so nobody types their own version.
- **Country and language:** one spelling each. "UK", "U.K." and "United Kingdom" are three different values to a computer.
- **Dates:** real dates, not text. Check whether 03/04 means March or April before you convert anything.

Look closely at the notes column too. It often holds the facts that matter most: "pays by cheque", "call the daughter", "never email before ten". If an automation must respect one of these, give it its own column.

## How do you deal with duplicates safely?

Fix the formats first, because many duplicates only become visible once emails and phone numbers are written the same way. Then sort the matches into two groups.

**Clear matches** share something specific, such as the same company registration number, or the same name and email. These can be merged quickly.

**Possible matches** only look alike: similar names, the same street, a shared info@ address. A person should check these. Two branches of one company, or a parent and child at the same address, are not duplicates.

When you merge, keep the older customer number, carry over the notes from both rows, and record which number was merged into which. Invoices and orders elsewhere may still point to the one you removed. If your accounting software has its own merge function, use it.

## What about old customers and people who opted out?

Do not delete rows just because they look old. Some records may need to be kept for tax or warranty reasons, so check with your accountant first. Marking a customer as inactive is often enough to keep them out of the automation.

Equally, personal details you no longer have a reason to keep should not stay in the list for ever. Our post on [GDPR checks before connecting tools](/blog/gdpr-checks-before-connecting-tools) covers the basics.

Take special care with people who asked not to be contacted. If two rows are merged and one says "do not contact", the merged row must say it too.

## Can an AI agent do the cleaning?

It can do part of it. An AI agent is useful for suggesting likely duplicates, splitting a messy address into separate fields, or pulling facts out of a notes column. It should propose changes, not make them silently, and it should never fill in a missing email or phone number by guessing.

Removing extra spaces, standardising phone numbers and spotting badly formed emails need no AI at all.

## How do you stop the mess coming back?

Change the way new customers get in. Use one form or one screen, make the key fields required, and have it search for an existing customer before creating a new one. Name one person who owns the list, and have them look at new and incomplete records once a month.

## When is a full clean-up not worth it?

If the list is short, fix it by hand in an afternoon. If you are about to move to a new system, clean only what you plan to move. And if you only need the automation for active customers, clean those and leave the rest marked as inactive.

A good first step is to take fifty rows at random and count how many you would trust an automation to act on. If it is nearly all of them, you are ready to start. If you would like a second opinion on whether your list is ready, you can book a short call with Swiftrix at https://cal.com/swiftrix.
