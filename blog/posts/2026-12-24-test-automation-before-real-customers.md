---
title: How to test an automation before it touches customers
description: Test an automation on copies of past work, then let it draft while a person sends, then go live in small steps. Here is what to check at each stage.
tags: automation, testing, AI agents
---

Test an automation in three stages: run it on copies of past work, then let it prepare drafts that a person checks and sends, then let it act alone on a small, low-risk part of the job. Move to the next stage only when you have looked at the results and understand every mistake.

You do not need a technical background for this. The person who does the task today is usually the best tester, because they know what a wrong answer looks like.

## What should you agree before testing starts?

Write down what "correct" means. For an automation that enters orders, that might be: right customer, right products, right quantities, right delivery address, and nothing entered twice.

Then sort the possible mistakes into two groups. Some are annoying, such as a missing order reference. Others are serious, such as sending one customer's prices to another. A few annoying mistakes may be acceptable at first. A serious one should stop the launch until you know the cause and have fixed it.

## How do you test without contacting real customers?

Keep the test separate from the real thing. In practice that means:

- **Use a test account or a copy.** Many accounting, CRM and webshop tools offer a test or demo company. If yours does not, work on a copy of the spreadsheet or on clearly marked test records.
- **Redirect every outgoing message.** During testing, all emails and texts should go to your own address, whatever the customer record says. Ask for this to be one setting for the whole system.
- **Check what else is connected.** Creating a test order may also trigger a stock change, a courier booking or an automatic confirmation from another tool. List these side effects before the first run.
- **Take a backup** of anything the automation will be able to change.

Be careful with real customer data in tests. Use only what you need, limit who can see it and delete the copies afterwards. Our post on [GDPR checks before connecting tools](/blog/gdpr-checks-before-connecting-tools) covers the questions to ask.

## Which examples should you test with?

Real past cases are better than invented ones. When people make up examples, they tend to write tidy ones, and customers do not write tidy emails.

Take a batch of recent work where you already know the right result. Run it through and compare the output with what your team did. Include ordinary cases, then add the awkward ones on purpose:

- An email with two orders in it, or an order and a complaint
- A missing quantity, address or customer number
- A customer who exists twice in your system
- A photo of a handwritten note, or a poor scan
- A message in another language
- A change to an order that was already sent
- The same message arriving twice
- A very large order, a zero or a negative amount

If the team says "that only happens now and then", put it in the test. Rare cases are the ones nobody remembers to mention at the start of a project.

## What if one of the connected tools is down?

Test this too. Ask whoever builds the automation to show you what happens when the accounting software does not respond, a password has expired or a file is missing.

A good answer has three parts: the work is not lost, a named person gets a message, and running it again does not create duplicates. A bad answer is silence. An automation that quietly stops can do more harm than one that fails loudly, because everyone assumes the work is being done.

## Why should it draft before it sends?

Old cases only show how it handles the past. The next stage is to run it on today's work, with a person approving each result before anything leaves the building. The automation prepares the reply, the order or the invoice. Your colleague checks it, corrects it if needed and presses send.

Keep a simple log of the corrections: what was wrong and what it should have been. After a while you will see a pattern. Perhaps one supplier's layout always confuses it, or it misreads delivery dates. Those are specific things to fix.

This stage matters most for AI agents. An ordinary rule-based automation should give the same result for the same input. An AI agent may word things differently each time, and it can be wrong in a confident tone. Test the same case more than once, and check that it hands unclear cases to a person when it should.

## When is it ready to go live?

There is no universal number of test cases. It is reasonable to go ahead when:

- The recent corrections are small and you understand them
- No serious mistake has appeared since the last change
- The awkward cases are handled or passed to a person
- Someone is named as responsible, and knows how to switch it off
- You know how to undo what it does

Then start small. Pick one type of request, one supplier or a few customers who know you well. Leave high-value and sensitive cases with people. Check everything at first, then a sample.

Avoid launching just before a holiday, at month end or in your busiest week. You want somebody at their desk with time to look.

## Do you need to test again later?

Yes, whenever something changes: a new price list format, an update to a connected tool, new instructions for an AI agent. Keep your batch of test cases, awkward ones included, and run it again after each change. It takes much less effort the second time, and it catches the case where fixing one problem brings back another.

## How much testing is enough?

Match it to the damage a mistake could do. An internal reminder that lands in your own inbox needs a quick check. Anything that sends money, prices, legal text or personal data needs all three stages.

If a task happens so rarely that you cannot collect a handful of past examples, it may not be worth automating yet. A checklist will probably serve you better.

To see how an AI agent behaves before you connect anything of your own, try the [live demo](/demo) and give it a few awkward requests. If you have an automation in mind and want to talk through how to test it, you can [book a short call with Swiftrix](https://cal.com/swiftrix).
