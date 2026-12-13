---
title: How to pull data out of PDF documents automatically
description: Data can be pulled out of PDFs automatically if you know what kind of PDF you have. Here is how it works, where it fails and how to catch mistakes early.
tags: automation, pdf, data entry, invoices
---

You can pull data out of PDF documents automatically by reading the text layer of digital PDFs directly, using text recognition on scanned ones, and checking every extracted value against simple rules before it goes anywhere important. It works well for documents that follow a pattern, such as invoices, delivery notes and order confirmations, and it fails most often on poor scans, handwriting and layouts that change every time.

## Why is PDF data so hard to reuse?

A PDF is designed to look the same on every screen and printer. It is not designed to be read by another program. The invoice total you can see in the corner is, to a computer, just some characters placed at a certain position on a page. There is no label saying "this is the total".

That is why many offices still have someone typing the supplier name, invoice number, date and amount from each PDF into the accounting system.

## What kinds of PDF are there, and why does it matter?

Open a handful of your real documents and check which kind they are, because the approach depends on it.

- **Digital PDFs.** Produced directly by software, for example an invoice exported from an accounting tool. You can select and copy the text. The easiest case: the text only needs to be found and labelled.
- **Scanned PDFs.** A photo of paper wrapped in a PDF. You cannot select the text. A program first has to recognise the letters (often called OCR, optical character recognition), which adds a step where errors can creep in.
- **Mixed documents.** A digital PDF with a scanned page attached, or a scan with a stamp, signature or handwritten note on top. These need both approaches and the most checking.

If most of your documents are digital, the job is usually simpler than people expect. If most are faded scans, expect more documents that still need a person.

## How does automatic extraction actually work?

There are three common approaches, and many real projects combine them.

1. **Fixed templates.** For a supplier whose invoices always look the same, you tell the program where each value sits: the invoice number is after "Invoice No.", the total is in the last line of the table. Predictable, but it breaks when the supplier changes the layout.
2. **Pattern rules.** Instead of fixed positions, the program looks for patterns: something that looks like a date, a VAT number, an IBAN or an amount next to the word "Total". This copes with small layout changes and works across several suppliers.
3. **AI reading.** A language model reads the whole document and returns the fields you asked for, much as a person would. This handles new and varied layouts best, but each document has a small running cost, and the model can occasionally return a confident answer that is wrong, so it still needs checks.

For a business with five regular suppliers, templates or patterns may be enough. For a business receiving documents from hundreds of different senders, AI reading usually makes more sense. Our earlier post on [automating invoice handling without new software](/blog/automate-invoice-handling-without-new-software) covers how the extracted data then reaches your accounting tool.

## Where does PDF extraction fail?

These are the usual failure points:

- **Poor scans.** Skewed pages, low resolution, shadows, coffee stains and faint thermal paper receipts all reduce recognition quality. A 1 can become a 7, a comma can become a full stop.
- **Handwriting.** Handwritten quantities on a delivery note or a scribbled correction on an invoice are much less reliable than printed text.
- **Tables that span pages.** Line items that continue on page two, with repeated headers or subtotals in between, are a classic source of duplicated or missing lines.
- **Number formats.** "1.250,00" and "1,250.00" mean the same amount in different countries. A program that guesses wrong is off by a factor of a thousand. This matters for any business dealing with suppliers across the EU and the UK.
- **Several documents in one file.** A PDF containing three invoices needs splitting first.

None of these is a reason not to automate. They are reasons to design for checking from the start.

## How do you catch mistakes before they cost money?

Good extraction setups do not trust their own output. A few simple checks catch most problems:

- **Do the sums add up?** Line totals should match the subtotal, and subtotal plus VAT should match the total. If they do not, something was misread.
- **Does it match what you already know?** The supplier's VAT number should match the one in your records. The order number should exist in your system. The amount should be close to the purchase order.
- **Is it a duplicate?** The same supplier and invoice number should not be booked twice.
- **How sure was the program?** Many OCR tools give a confidence score for each value they read. Low confidence should mean a person looks at it.

Anything that fails a check goes into a short review list with the original PDF next to the extracted values, so a person can correct it quickly. Over time, that list shows which suppliers cause trouble.

## When is it not worth automating?

If you receive twenty PDFs a month, a person typing them in is probably cheaper and less fuss than any setup. The same goes for documents that are different every time and need judgement to interpret, such as legal letters or free-text complaints: an AI can summarise them, but you usually would not want it to fill in fields without a person reading them.

Also ask whether the PDF is needed at all. Some suppliers can send the same data as a structured file, such as an e-invoice or a CSV export. Clean data at the source beats reading it back out of a picture.

## How do you start?

Collect twenty to fifty real documents of one type, including a few of your worst scans. Write down which fields you need and where they should go. Then test extraction on that sample and see how many come through cleanly. That tells you more than any feature list.

If you want to see how an AI agent works through routine office tasks and hands unclear cases to a person, there is a live example on our [demo page](/demo). If you have a pile of PDFs and want a second opinion on whether it is worth automating, you can book a short call at https://cal.com/swiftrix.
