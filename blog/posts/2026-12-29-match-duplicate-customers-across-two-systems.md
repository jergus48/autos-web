---
title: How to match duplicate customers across two systems
description: Link the same customer in your CRM and accounting software with a matching table, merge only true duplicates, and decide which system wins for each field.
tags: customer data, integrations, data entry, CRM
---

To sort out customers who appear in two systems, export both lists, match them on something specific such as a VAT number or billing email, and record each pair in a small matching table. In most cases you should link the two records, not merge them: only true duplicates inside the same system need merging.

That distinction saves a lot of work, and prevents some damage that is hard to undo.

## What is the difference between linking and merging?

Suppose Murphy Joinery is in your CRM as customer 1182 and in your accounting software as M045. That is not a mistake. Each system needs its own record. What is missing is a note saying that 1182 and M045 are the same company. Adding that note is **linking**.

Now suppose the CRM also has "Murphy Joinery Ltd" as customer 2310. That is a real duplicate, and the two CRM records should become one. That is **merging**.

Linking is easy to reverse: you delete the note. Merging often is not, because orders, notes and emails move to the surviving record and may be impossible to separate later.

## What do you need before you start?

Export both lists on the same day, including each system's own customer number. Keep an untouched copy of each. Include the date of the last order or invoice if you can, because it helps you decide which records matter.

Then make the fields comparable in your working copy. Put emails in lower case, remove spaces from phone numbers and VAT numbers, and use one spelling for each country. If the lists are in poor shape, start with our post on [cleaning up a messy customer list](/blog/clean-up-messy-customer-list).

## Which fields should you match on?

Go from the strongest evidence to the weakest, and take each matched pair out of the pile before the next round:

1. **An existing reference.** Sometimes one system already holds the other's number, perhaps in a notes field or from an old import.
2. **VAT or company registration number.** Strong evidence for business customers, although several branches can share one.
3. **Billing email.** Good for a person's own address, weaker for a shared one. An accountant or a head office may use one address for several companies.
4. **Phone number together with postcode.** Useful when one of them alone would not be enough.
5. **Similar name.** Only a hint. Treat it as a question for a person, never as an answer.

In a spreadsheet, a lookup formula can handle the exact matches in the first three rounds. Similar names need more: ignoring endings such as Ltd, UAB or GmbH helps, and an AI agent can suggest likely pairs with a reason for each. It should suggest only. "Baltic Wood" and "Baltic Woods" may be a typing error or two competing firms.

## What should the matching table look like?

Keep it simple, with one row for each pair:

- The customer number in system A.
- The customer number in system B.
- How they were matched: VAT number, email, by hand.
- Who confirmed it, and when.
- A status: confirmed, to check, or no match.

Record the "not the same" decisions too. Otherwise the same two names will come up for checking every time.

The table will also show you where the link is not one to one. A group with one CRM record may have three accounts in the accounting software, one for each company it wants invoiced. That can be correct, so do not force the records together.

If either system has a spare field for an external reference, copy the other system's number into it. A later integration can use it.

## How do you merge true duplicates safely?

Work inside one system at a time, and use its own merge function if it has one. Before you confirm, check four things:

- **Which record survives.** Usually the one with the invoices, the orders or the link to the other system.
- **What happens to the history.** Try it on a test customer first and see where the notes, attachments and open orders end up.
- **Conflicting details.** Two addresses may mean the customer moved, or that one is for deliveries.
- **Contact preferences.** If one record says "do not contact", the surviving record must say so too.

Take extra care in the accounting software. Issued invoices are part of your legal records, and some packages do not let you merge or delete a customer with transactions. Making the spare account inactive is often the safer choice. Ask your accountant if you are unsure.

Update the matching table straight after each merge, so that nothing points to a record that no longer exists.

## Which system wins when the details differ?

Once the records are linked, you will see the disagreements: a new phone number in the CRM, an old one in accounts. Do not pick one winner for everything. Decide field by field.

A common split is that the accounting software owns the legal name, VAT number and billing address, while the CRM owns contact people, phone numbers and sales notes. Write the rule down, because any automatic sync will need exactly this list.

Be wary of "the newest change wins". It sounds fair, but it lets a careless edit in one system overwrite a checked detail in the other.

## How do you stop new duplicates?

Choose one place where new customers are created, and let the other system receive them from there. An integration can create the second record and save both numbers at the same moment, so the link exists from day one. It should look for an existing customer first and send uncertain cases to a person.

If you are not ready for that, a monthly check of new customers without a row in the matching table catches most gaps while they are still easy to fix.

## When is it not worth doing?

If you have a few dozen active customers, two people can match the lists by hand in one sitting. If one of the systems is about to be replaced, match only the customers you intend to move. And if nobody ever needs to see information from both systems together, two unlinked lists may cause no real trouble.

Otherwise, start with the customers you invoiced this year. They are the ones where a mix-up costs you something, and the list is much shorter than the full history.

If you want the two systems to stay matched without manual checks, you can [book a short call with Swiftrix](https://cal.com/swiftrix).
