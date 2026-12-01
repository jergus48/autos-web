---
title: What data does an AI agent need, and how to limit it
description: An AI agent needs only the data for its one job. How to decide what to give it, what to keep out, and how to limit access so a mistake stays small.
tags: ai agents, data protection, gdpr, security
---

An AI agent needs access to the data for the one job you give it, and nothing more: an agent that enters orders from email needs the order inbox and your product list, not your payroll folder. The safest way to set one up is to start from the task, list the exact data each step touches, and give the agent only that, with read access wherever writing is not needed.

This sounds obvious, but in practice it is easy to hand an agent a full mailbox login or an admin account "to save time".

## Start with the task, not the data

The common mistake is to ask "what data do we have?" and connect all of it. Turn the question round. Write down the job in plain steps, then note what each step reads and what it changes.

Take an agent that handles incoming supplier invoices:

1. Read new emails in the invoices inbox. **Reads:** one mailbox, not every mailbox in the company.
2. Open the PDF attachment and pull out supplier, amount, date and invoice number. **Reads:** the attachment.
3. Check the supplier against your supplier list. **Reads:** the supplier list.
4. Create a draft bill in the accounting software. **Writes:** draft bills only.
5. Flag anything unclear for a person. **Writes:** a note or a message to one colleague.

That list is the agent's access plan. It does not need customer records, bank access, the sales pipeline or the HR drive. If you cannot explain why a step needs a piece of data, the agent should not have it.

## Which kinds of data should an agent usually not see?

Some data is rarely needed for routine office work and causes real harm if it leaks or is misused. Keep these out unless the task truly depends on them:

- **Bank logins and payment approval.** An agent can prepare a payment run for a person to approve. It should not be able to send money on its own.
- **Health, payroll and HR records.** Health data is a special category under GDPR, payroll and HR files are personal and confidential, and most automation tasks have no reason to touch any of them.
- **Passwords and admin accounts.** Give the agent its own account with limited rights, never a manager's login.
- **Whole shared drives and old archives.** If the agent needs three folders, connect three folders.

If a task genuinely needs sensitive data (for example, a clinic booking assistant that sees appointment types), that is a decision to make deliberately, with your data protection checks done first. Our earlier post on [GDPR checks before connecting tools](/blog/gdpr-checks-before-connecting-tools) covers what to look at.

## How do you actually limit what an agent can reach?

Limiting access is mostly done with tools you already have. The useful levers are:

- **A separate account for the agent.** Its own email address, its own user in the accounting tool, its own key for each connection. You can see what it did, and you can switch it off without touching anyone else.
- **Read-only where possible.** Many steps only need to look. An agent that answers questions about order status needs to read orders, not edit them.
- **Drafts instead of final actions.** Let the agent create draft bills, draft replies or draft orders, and have a person confirm. This is often the single most effective limit.
- **Narrow scopes on connections.** Most modern software lets you choose what a connected app can do: read calendar but not delete it, access one mailbox but not all of them. Choose the smallest option that works.
- **Limits on volume and value.** For example, anything over a set amount, or more than a set number of changes in an hour, goes to a person.

None of this requires exotic security software. It requires someone to sit down and make the choices instead of clicking "allow all".

## What about the AI model itself?

When an agent uses a language model, parts of your data are sent to that model to be read and processed. A few questions are worth asking:

- **Where is the data processed and stored?** For EU businesses this matters for GDPR. Check the provider's terms and data processing agreement.
- **Is your data used to train the provider's models?** Business plans from the main providers generally offer terms that exclude this, but check the plan you are actually on.
- **How much of each document is sent?** Often the agent only needs a few fields. Masking personal details the step does not need is a sensible habit.

You need answers to these in writing before the agent goes live.

## Keep a record of what the agent did

Limiting access is half the job. The other half is being able to see what happened. A good setup keeps a simple log: which email it read, what it created, and which cases it passed to a person. When a customer asks why their order was entered twice, you can answer. A log also helps you tighten access later: if the agent has never used a connection after a month, remove it.

## When is limiting access not worth the effort?

Honesty matters here. For a small internal tool that only reads a public price list and writes a summary to one person, a long access review is overkill. Spend the effort where the risk is: anything touching money, personal data, customers or systems that are hard to undo. A quick rule: the more an agent can change, and the harder those changes are to reverse, the tighter its access should be.

Some tasks are not suitable for an agent at all if doing them safely needs broad access to sensitive records. A simple rule-based automation, or a person, may be the better choice.

## A short checklist

Before an agent goes live, you should be able to answer yes to each of these:

- The task is written down step by step, with the data each step reads and writes.
- The agent has its own account, not a borrowed login.
- Each connection uses the narrowest permission that works.
- Money, deletions and messages to customers go through a person, at least at first.
- Personal data the task does not need is filtered or masked.
- There is a log, and someone knows how to switch the agent off.

If you want to see how an agent behaves when it is limited to one job, try the [live agent demo](/demo). And if you are planning one for your own office, we are happy to go through the access plan with you on a call at https://cal.com/swiftrix.
