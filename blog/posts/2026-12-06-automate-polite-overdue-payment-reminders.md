---
title: How to automate polite payment reminders for overdue invoices
description: Overdue invoice reminders can run on a schedule from your accounting data, stay polite and stop the moment a customer pays. How to set it up well.
tags: automation, invoices, finance, email
---

You can automate payment reminders by letting a small system read your unpaid invoices from your accounting software each day, send a short, friendly email at fixed points after the due date, and stop as soon as the payment is recorded. The tone stays polite because you write the messages once, carefully, and a person takes over when a customer replies or the amount gets serious.

Chasing money is a job people put off. It feels awkward, it is easy to forget, and when it is finally done it is often rushed. A reminder sequence fixes the forgetting and the rushing, and it can make the tone better, not worse.

## Why do overdue invoices slip through in small businesses?

In most small companies nobody's main job is credit control. The owner, a bookkeeper or the office manager chases payments when they notice them, usually at month end. By then an invoice that was a few days late is several weeks late, and the reminder has to be firmer than it would have been.

Common patterns:

- Reminders depend on someone opening the accounting software and filtering by due date.
- Each person writes their own wording, so customers get inconsistent messages.
- A customer who paid yesterday gets a reminder today because the bank feed was not reconciled.

What is needed is a schedule, good wording and a reliable "has this been paid?" check.

## What does an automated reminder sequence look like?

A typical sequence for business customers has three or four steps:

1. **A few days before the due date:** a short, neutral note. "Just a reminder that invoice 1043 is due on Friday. The invoice is attached in case it is useful."
2. **Shortly after the due date:** friendly and assuming good intent. "We have not seen payment for invoice 1043 yet. If it is already on its way, please ignore this."
3. **A couple of weeks overdue:** clearer, and asking for a reply. "Could you let us know when we can expect payment, or if there is a problem with the invoice?"
4. **Later still:** this one goes to a person, not to the customer. The system flags the invoice so the owner or bookkeeper can call.

The exact timing depends on your payment terms and your customers. A wholesaler with 30-day terms and long-standing clients will want a gentler rhythm than a tradesperson whose customers pay on completion.

## How do you keep automated reminders polite?

Most rude reminders were written in a hurry. Writing the messages once, calmly, already helps. A few rules:

- **Assume it is a mistake.** Most late payments are a missed email, a lost invoice or an approval stuck in the customer's own process. Write as if that is the case.
- **Make paying easy.** Attach the invoice and include the payment details or a payment link in every message.
- **Use the customer's name and the real figures.** "Invoice 1043 for 640 euros, due 12 November" reads as a note from a person. "You have outstanding invoices" reads as a bill collector.
- **Send from a real address.** Replies should land with someone who can answer them, not in an unread no-reply box.
- **Respect the relationship.** Let staff mark certain customers (a key account, someone you have agreed a payment plan with) so they are skipped.

## What is the "has it been paid?" check, and why does it matter most?

The worst outcome of an automated reminder is chasing someone who has already paid. It looks careless and damages trust quickly.

So the system should check the invoice status in your accounting software right before each send, not rely on a list from last week. That only works if payments are recorded promptly. If your bank feed is reconciled once a month, either reconcile more often or add a short delay and a manual confirmation for larger invoices.

It also helps to stop the sequence when a customer replies. A reply usually means a conversation has started ("we are waiting for our client to pay us", "the delivery was short"), and a further automatic reminder in the middle of that conversation feels tone-deaf. If you already route incoming mail automatically, as described in our post on [sorting and routing a shared inbox](/blog/sort-route-shared-inbox-email-automatically), replies to reminders can go straight to the person who handles accounts.

## Where does an AI agent help, and where should it stay out?

A simple scheduled automation handles most of this. An AI agent becomes useful on the replies: reading "we paid on Tuesday, reference ABC", checking whether that payment appears, and either closing the reminder or passing it on with a short summary. It can also spot replies that mention a dispute and flag them instead of letting the sequence continue.

What an agent should not do on its own: agree payment plans, waive fees, threaten legal action or send anything to a customer who is clearly upset. Those decisions belong to a person. You can see how an agent hands unclear cases over in our [live demo](/demo).

## When is automating payment reminders not worth it?

Be honest with yourself before building anything:

- **You only invoice a handful of customers a month.** A calendar reminder and two saved email templates may be enough.
- **Most of your late payers are a few large clients.** The answer there is usually a phone call to their accounts team, not more emails.
- **Your payment data is not reliable.** If you cannot trust the "paid" status in your accounting software, fix that first, or the automation will chase people who have paid.
- **Your accounting software already does it.** Many tools have built-in reminders. Try them before paying for anything custom. A custom setup makes sense when you need it to work across several tools, handle replies or follow rules the built-in feature cannot.

## A note on late payment rules

In the UK and across the EU there are laws that allow businesses to claim interest and compensation on late payments from other businesses. Whether to mention this in your reminders, and when, is a commercial decision and a legal one. Check with your accountant or adviser before adding it to a template, and never add it to the friendly early messages.

## Getting started

Write the three customer-facing messages, decide the timing, and run the sequence on a few invoices while someone watches what goes out. Once you trust it, let it run on everything. If you want help connecting it to your accounting software, you can book a call at https://cal.com/swiftrix.
