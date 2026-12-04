---
title: How long does an automation project take to go live?
description: How long an automation project takes from first call to going live, what each stage involves, what slows projects down and how to keep yours short.
tags: automation, projects, planning
---

A small, well-defined automation is usually a matter of weeks rather than months, but the honest answer is that the timeline depends far more on your side than on the building itself. Clear examples, quick access to your tools and one person who can make decisions will shorten a project more than any technology choice.

## What are the stages of an automation project?

Most projects, whatever their size, go through the same steps:

1. **First call.** You describe the task, who does it now and what annoys everyone about it. The goal is to see whether it is worth automating at all.
2. **Looking at real examples.** The builder needs to see the actual emails, invoices, spreadsheets or forms, including the awkward ones.
3. **A short written scope.** What the automation will do, what it will not do, which tools it connects to and what happens when something does not fit.
4. **Access.** Logins, test accounts or API keys for the systems involved, agreed with whoever is responsible for them.
5. **Building.** The part people expect to take longest. Often it does not.
6. **Testing with real data.** Running the automation on last month's documents or on a copy of your data, and checking the results against what a person would have done.
7. **Going live alongside the old way.** For a while, the automation runs and a person checks its work.
8. **Handover.** Who watches it, who gets told when something fails and what to do about it.

## Which stage takes the longest?

Rarely the building. In many projects the slowest stretches are waiting for examples, waiting for access and waiting for a decision on an edge case.

A typical example: an office wants supplier invoices read from an inbox and entered into the accounting tool. The connection itself is not complicated. What takes time is discovering that three suppliers send scanned images instead of PDFs, that one sends two invoices in a single file, and that nobody is quite sure which cost centre certain items belong to. Each of those questions needs an answer from someone in the business, and every day that answer waits is a day added to the project.

Testing is the other stage people underestimate. An automation that works on ten tidy examples can still trip on the eleventh. Running it on a full month of real documents first is the difference between a tool your team trusts and one they quietly stop using.

## What makes a project take longer than planned?

The usual causes:

- **The process is not written down anywhere.** It lives in one person's head, and that person is busy or on holiday.
- **Too many exceptions.** If every second case is "it depends", the rules have to be agreed before they can be automated. We wrote about this in [how to tell if a task is too messy to automate](/blog/how-to-tell-if-task-too-messy-to-automate).
- **Older systems without a proper connection.** Some software offers no clean way in, so the builder has to work around it with exports, file drops or screen-level workarounds.
- **Scope growing during the build.** "While you are at it, could it also..." is natural, but each addition reopens testing.
- **Nobody owns the decision.** When three managers each have a view on how the output should look, the project waits for them to agree.
- **IT or security approval.** Access to email or accounting data often needs sign-off, so start early.

## What makes a project go quickly?

The fastest projects tend to have the same things in common:

- one clearly defined task, not a wish list
- a person inside the business who knows the process and can answer questions the same day
- a folder of real examples, including the strange ones, shared at the start
- access to the tools sorted out in the first week
- agreement that version one handles the common cases and sends the rest to a person

That last point matters a lot. An automation that handles most cases well and hands unclear ones to a human can go live much sooner than one that tries to cover every possibility from day one. You can add the rarer cases later, once you see which ones actually come up.

## Does an AI agent take longer than a simple automation?

Usually a little, yes. A rule-based automation (when a form arrives, create a row, send an email) either works or it does not, and testing is straightforward. An AI agent that reads emails or documents and decides what to do with them needs more testing, because its behaviour has to be checked on a wide range of real inputs, and you need to decide clearly when it should stop and ask a person.

If you are unsure which of the two you need, [automation versus an AI agent](/blog/automation-vs-ai-agent-which-you-need) covers the difference. You can also try a working agent at [/demo](/demo) to get a feel for what it does and where a person still steps in.

## Is it worth paying to go faster?

Sometimes. If a seasonal peak is coming, or a staff member who does the task is leaving, a deadline is real and worth planning around. But rushing the testing stage to hit a date is rarely a good trade. A delayed launch costs you a few more weeks of the old way of working. A broken launch costs you the trust of the team who has to use it.

It is also fair to say that some tasks do not deserve a project at all. If something takes ten minutes a week and rarely goes wrong, the time spent on calls, scoping and testing may never pay back.

## How can you prepare before the first call?

You can save a surprising amount of time by doing a little homework:

- write down the steps of the task as it is done today, in plain words
- collect ten to twenty real examples, and mark the ones that cause trouble
- list the tools involved and who holds the logins
- decide who on your side will answer questions and approve the result
- think about what "done" looks like: what should happen automatically, and what should still come to a person

With that in hand, the first conversation can move straight to whether the task is worth automating and how, instead of spending the hour on discovery. If you have a task in mind, you can [book a short call](https://cal.com/swiftrix) and bring those notes along.
