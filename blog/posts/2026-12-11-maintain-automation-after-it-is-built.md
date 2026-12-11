---
title: Who fixes an automation when something changes?
description: Automations break when the tools or processes around them change. Here is who should own maintenance, what to agree before go-live, and what it involves.
tags: automation, maintenance, integrations, ownership
---

An automation needs a named owner inside your company and an agreed way to get it fixed, because it will eventually break when something around it changes: a software update, a new invoice layout, a renamed folder. Most of the work is not repairs but noticing early, and that is cheap to arrange if you decide it before the automation goes live rather than after the first failure.

## Why do automations break at all?

An automation is a set of instructions that relies on things staying roughly the same. It expects the supplier's invoice to have the total in a certain place, the shared folder to keep its name, and the accounting tool to accept data in a certain format. When one of those changes, the automation either stops or, worse, carries on doing the wrong thing.

Typical causes in a small business:

- **A connected tool updates.** Online software changes its screens, its exports or the way other programs connect to it.
- **Your own process changes.** You add a new product category, a new VAT rate, a second warehouse or a new approval step, and nobody tells the automation.
- **The input changes.** A big supplier redesigns its invoices, a customer starts sending orders as photos instead of PDFs, a form gets a new field.
- **Access expires.** A password is changed, the person whose account the automation used leaves, or a connection token runs out.
- **Volume grows.** Something built for twenty orders a day starts struggling at two hundred.

None of this means automation is fragile by nature. A spreadsheet process breaks in the same situations; you just notice it as "someone spent all morning fixing the report" rather than as an error message.

## Who should own it inside the company?

Every automation should have one person inside the business who owns it. Not a developer, just someone who uses its output and would notice if it went quiet. For an invoice automation that is usually whoever handles payables. For an order entry agent, the person who used to type the orders.

Their job is small:

- Glance at a short daily or weekly summary of what the automation did.
- Know where to look when something seems off.
- Report problems to whoever maintains it, with an example.
- Tell the maintainer in advance about changes to the process: a new supplier, a new product line, a new tool.

The last point matters most. Many breakages are predictable. If the office knows the accounting software is moving to a new version in March, a short message beforehand turns an emergency into a planned change.

## Who does the actual fixing?

There are three realistic options, and the right one depends on how important the automation is and who built it.

**The people who built it.** For anything custom, this is usually the simplest. Agree up front how small fixes are handled: a support arrangement with a set number of hours, or fixes charged per job with a rough response time. Either is fine, as long as it is written down.

**Someone in-house.** If you built the automation in a no-code tool and it is simple, a technically confident person in your team can often maintain it. This works well until that person leaves, which is the same problem we wrote about in [what to do when the person who built your spreadsheet leaves](/blog/when-spreadsheet-builder-leaves). Insist on a short written description of how it works.

**Nobody, by design.** Some automations are small enough that if they break, you simply go back to doing the task by hand for a week. That is a legitimate choice, as long as it is a conscious one and the manual steps are still written down somewhere.

## What should you agree before it goes live?

A few minutes of planning here saves a lot of stress later. Before go-live, make sure you have:

- **A short description in plain words** of what the automation does, what it reads, what it writes and which accounts it uses.
- **Alerts that reach a person.** If a run fails, someone should get an email or a message, not just a line in a log nobody reads.
- **A manual fallback.** Write down how to do the task by hand, so a breakage slows you down rather than stopping you.
- **Access in the company's name.** Connections should use a company or service account, not the personal login of whoever set it up.
- **Your own copy of everything.** Code, settings and documentation should be somewhere you control, so you can hand them to someone else if you ever need to.
- **A clear support arrangement.** Who to contact, how quickly they respond, and how fixes are paid for.

## How much maintenance does an automation really need?

It varies a lot, and anyone who gives you a precise figure without seeing the setup is guessing. As a rough guide: a simple automation between two stable tools may need almost nothing for long stretches. An AI agent that reads free-form emails from many different senders needs more attention, mainly in the first weeks, as you find the cases it handles poorly and adjust its instructions.

A useful habit is a short review a month or so after launch, then every few months. Look at what the automation got wrong, which cases it handed to a person, and whether anything in your process has changed.

## When is it not worth maintaining an automation?

Sometimes the honest answer is to switch it off. If the process it supports has changed so much that it needs rebuilding, if the volume has dropped to a few cases a month, or if the time spent fixing it is close to the time it saves, retire it and go back to a simple manual routine. Keeping a broken or barely used automation running out of habit is worse than not having one.

## The short version

Automations do not need constant care, but they do need an owner, alerts, a fallback and a clear person to call. Agree those before go-live and most breakages become a short message and a quick fix rather than a lost week.

If you want to see what a well-behaved agent looks like, including how it hands unclear cases to a person, try the [live demo](/demo). And if you are planning an automation and want to talk through how it would be maintained, you can [book a call](https://cal.com/swiftrix).
