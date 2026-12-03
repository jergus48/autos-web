---
title: How to keep stock in sync between a spreadsheet and a webshop
description: Stop selling items you no longer have. How to sync stock levels between a spreadsheet and an online shop, what to decide first, and when manual updates are fine.
tags: automation, integrations, webshop, stock, spreadsheets
---

To keep stock levels in sync between a spreadsheet and an online shop, you decide which one is the single source of truth for each number, then connect them so that sales, returns and deliveries update that source automatically and the other side follows. The connection itself is usually the easy part; the hard part is agreeing on product codes, timing and who is allowed to change what.

## Why do stock levels drift apart in the first place?

In many small shops the stock list lives in a spreadsheet, because it is quick and also holds supplier prices or shelf locations. The webshop has its own stock numbers, and someone copies changes across when they have time.

Drift creeps in from several directions:

- an order comes in online, the webshop lowers its count, but the spreadsheet is only updated at the end of the day
- a customer buys in the physical shop or at a market, and the webshop never hears about it
- a delivery arrives and is added to the spreadsheet, but the webshop still shows the item as sold out
- returns are put back on the shelf without anyone touching either number
- two people edit the spreadsheet at once, or someone sorts one column and not the others

After a few weeks nobody fully trusts either number.

## Which should be the source of truth: the spreadsheet or the shop?

This decision matters more than the tool. Two numbers that are both edited by hand will always disagree eventually.

If almost all your sales are online, the webshop is usually the better master for stock. It lowers the count at the moment of sale, and the spreadsheet becomes a report filled from the shop, plus a place to record deliveries that are pushed back.

If you sell through several channels (a physical shop, wholesale orders by email, more than one marketplace), the spreadsheet or a proper stock tool often makes more sense as the master, with each channel reporting its sales to it and receiving updated counts back.

Whichever you choose, write it down and tell the team: stock is changed here, and only here.

## What do you need to sort out before connecting anything?

**Product codes.** Every item needs one code (an SKU) that is identical in the spreadsheet and in the shop. Matching on product names fails as soon as someone writes "Mug, blue" in one place and "Blue mug" in the other. Variants such as size and colour each need their own code.

**Timing.** Decide how fresh the numbers need to be. A shop selling one-off items needs near-instant updates. A shop with deep stock of a few hundred products can often live with a sync every 15 minutes or once an hour.

**Buffers.** Many shops show slightly less stock online than they have, for example holding back one or two units of fast sellers. This covers the gap between a sale in the physical shop and the next sync.

**Who changes what.** Deliveries, stock counts and write-offs (broken, lost, expired) should each have a clear owner and a clear place to be recorded.

**A clean starting list.** Count your stock (or at least your bestsellers) before the first sync, so old mistakes are not copied across.

## How can the spreadsheet and the shop actually be connected?

There are a few common routes.

**The shop's own import.** Most webshop platforms let you upload a stock file. This is not automatic, but a tidy spreadsheet with correct codes, uploaded once a day, is already a big step up from changing numbers by hand.

**A ready-made app or plug-in.** Many platforms offer apps that sync stock with a Google Sheet or an Excel file stored online. If your setup is ordinary, try these first. Check whether they sync in both directions, how often, and what happens when a code is missing.

**An integration platform.** Tools such as Zapier or Make can update a row when an order is paid and push a new count to the shop when a cell changes. They are flexible but need careful setup and someone to watch them.

**A small custom link.** When you have several sales channels, bundles (one product made of several stock items), or an older system that offers no ready connector, a short custom script or integration is often the cleanest answer. It can also warn you when the two sides disagree instead of quietly overwriting one.

If the webshop also needs to talk to your accounting software, it is worth planning both links together. We covered that side in [how to stop double entry between your webshop and accounting](/blog/stop-double-entry-webshop-accounting).

## What can go wrong with stock sync?

Plan for these:

- a product added to the shop without a matching code in the spreadsheet, so its sales are never counted
- a sync that runs in both directions and overwrites a fresh change with an older one
- someone editing the spreadsheet layout (inserting a column, renaming a sheet) and breaking the link without anyone noticing
- bundles and variants being counted as separate items when they share physical stock
- returns and cancelled orders not putting stock back

A good setup logs every change it makes and tells a named person when something does not match, rather than guessing.

## When is updating stock by hand still fine?

Automation is not always worth it. If you have a few dozen products, sell almost only online, and rarely run out, the webshop's own stock counter may be all you need, with the spreadsheet updated weekly for your own records.

It is also too early to automate if your codes are inconsistent, nobody agrees on which number is right, or your range changes completely every month. Fix the list and the habits first.

The signs it is time to connect things: you oversell more than now and then, someone spends a part of every day copying numbers, or you are adding a second sales channel.

## How do you start?

Pick your source of truth, give every product one code and do a clean count. Then try the simplest connection your platform offers and watch it for a couple of weeks. If your channels, bundles or older systems make that hard, that is the point where a custom link earns its place.

If you want to see how an AI agent handles the related work of reading orders from emails, there is a live example at [/demo](/demo). And if your stock setup has more moving parts than a plug-in can handle, you can [book a short call](https://cal.com/swiftrix) to talk it through.
