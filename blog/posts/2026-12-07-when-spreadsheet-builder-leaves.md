---
title: What to do when the person who built your spreadsheet leaves
description: When the colleague who built a key spreadsheet leaves, write down what it does, test it with someone else and decide whether to keep, simplify or replace it.
tags: spreadsheets, processes, handover, automation
---

When the person who built a business critical spreadsheet leaves, the first job is not to rebuild it but to understand it: list what it does, who depends on it and which parts only they knew how to run. Once that is written down, you can decide calmly whether to keep it, simplify it or move the process into a proper tool.

Many small companies run on one or two spreadsheets that a single person grew over years. It works because that person knows its quirks. When they hand in their notice, the risk is not the file itself. It is everything about the file that lives only in their head.

## Why is this such a common problem?

Spreadsheets are easy to start and easy to extend. Someone adds a tab for a new customer type, a lookup to save typing, a macro to copy figures into a report. Nobody plans it, so nobody documents it. Over time the file becomes a small piece of software with one developer and no manual.

Typical warning signs:

- Only one person is allowed to "touch" certain tabs.
- There are hidden sheets, macros or links to other files that nobody else has opened.
- The monthly process includes steps like "then I fix the totals by hand".
- People keep a copy on their desktop because the shared one sometimes breaks.

If two or more of these sound familiar, treat the departure as a project, not a handover chat on their last afternoon.

## What should you do before they leave?

Use their notice period well. A few focused sessions are worth more than a long document nobody reads.

1. **Watch them use it.** Ask them to run a normal week or month while someone else watches and takes notes. You will see the manual steps that never get mentioned in a description.
2. **List the inputs and outputs.** Where does the data come from (exports, emails, other files, typed in by hand)? What comes out (invoices, orders, a report for the boss, figures for the accountant)? Who receives each output?
3. **Find the hidden parts.** Ask directly about macros, hidden tabs, external links, named ranges and any password protection.
4. **Mark the fragile spots.** Ask "what usually goes wrong, and what do you do then?" The answers are often the most valuable part of the whole exercise.
5. **Have someone else run it once.** Before the last day, a colleague should complete one full cycle alone, with the leaver available for questions only.

Keep the notes next to the file, in plain language. A one page "how this works" is enough if it covers inputs, outputs, steps and known problems.

## What if they have already gone?

It is harder but usually recoverable. Start by making a copy of the file and working only on the copy. Then:

- Open every tab, including hidden ones, and write one line on what each seems to do.
- Check for macros and links to other files. A link to a folder on a former employee's laptop will break silently.
- Trace one real example from start to finish, such as one order or one month of payroll inputs, and compare the result with what was produced last time.
- Ask the people who receive the outputs what they expect to see. They often know more about the rules than you think.

## Should you keep the spreadsheet, simplify it or replace it?

Not every inherited spreadsheet needs replacing. Be honest about which case you are in.

**Keep it** when the file is fairly simple, one or two people use it, the data volume is small and the steps are now written down. A spreadsheet is a perfectly good tool for many jobs. Replacing a working file just because the author left can cost more than it saves.

**Simplify it** when it works but has grown messy. Remove dead tabs, replace clever formulas with clearer ones, cut the manual fixes and add a short instructions tab.

**Replace or automate it** when several people edit it at once, it copies data that already exists in another system, mistakes are expensive, or the monthly routine involves a lot of re-typing. In those cases the departure is a good moment to move the process into a tool built for it, or to connect the systems so the data flows by itself. We wrote about the general signs in [when to move a business process out of Excel](/blog/when-to-move-process-out-of-excel).

## What does replacing it involve?

The notes you made are the brief. A developer or automation studio needs exactly that: inputs, outputs, steps, exceptions and who uses what. Without them, the first weeks of any project are spent reverse engineering the file.

A good replacement keeps what the spreadsheet did well (it was flexible and people understood it) and fixes what it did badly (single person knowledge, manual copying, no checks). Often that means:

- Pulling data straight from the systems you already use instead of pasting exports.
- Adding simple checks, for example flagging an order with a price far outside the usual range.
- Keeping an export to Excel, because people like to look at figures in a spreadsheet, even when the work happens elsewhere.

Where the work involves reading emails or documents and typing them in, an AI agent can take over the reading and entry, and pass unclear cases to a person. You can see how that looks in practice in our [live agent demo](/demo).

## How do you stop this from happening again?

The aim is that no important process depends on one person's memory.

- Keep a short written description of every file or tool that money depends on.
- Make sure at least two people can run each critical process, and let the second person do it for real now and then.
- Store files in a shared location, not on personal drives, with sensible access rights.
- Review the list once a year: which spreadsheets have grown into something bigger than they should be?

None of this needs special software, just a little time while things are calm.

If you have inherited a spreadsheet that you are not sure about, you can book a short call at https://cal.com/swiftrix and we will tell you honestly whether it is worth keeping, tidying or replacing.
