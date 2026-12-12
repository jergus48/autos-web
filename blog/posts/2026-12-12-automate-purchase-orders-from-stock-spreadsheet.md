---
title: How to automate purchase orders from a stock spreadsheet
description: You can turn low stock in a spreadsheet into draft purchase orders automatically. Here is how it works, what you need first and where a person should still decide.
tags: automation, purchasing, stock, spreadsheets
---

You can automate purchase orders from a stock spreadsheet by setting a reorder point for each item, letting a small program check stock levels on a schedule, and having it prepare draft orders per supplier for a person to approve and send. It works well when your stock figures are trustworthy and your suppliers are fairly stable; if your spreadsheet is often out of date, fix that first, because an automation will only order the wrong things faster.

## What does the manual process usually look like?

In many small businesses, purchasing is a weekly ritual. Someone opens the stock spreadsheet, scrolls through it, spots the items that look low, checks how much is on the way, then writes an email or fills in a supplier portal for each supplier. They copy item codes, quantities and prices by hand, and keep the sent emails as the only record of what was ordered.

It works, but it has familiar weak points:

- Items get missed because nobody scrolled that far down.
- The same item is ordered twice because the first order was not written anywhere visible.
- Orders depend on one person's memory of which supplier sells what, at which minimum quantity.
- When that person is on holiday, purchasing slows down or stops.

None of this is dramatic, but it adds up to stockouts, rushed deliveries and hours each week spent on copying.

## How does an automated purchase order flow work?

The basic version has four steps.

1. **Check stock against a reorder point.** For each item, you set the level at which it should be reordered. On a schedule, for example every morning, the automation reads the spreadsheet and finds items at or below that level.
2. **Subtract what is already on order.** It looks at a list of open orders, so it does not order something that is already on its way.
3. **Group by supplier and build drafts.** It collects the items for each supplier, applies minimum order quantities or pack sizes, and prepares a draft purchase order: a PDF, an email, or a file in the format the supplier accepts.
4. **Ask a person to approve.** Someone gets a short summary ("three draft orders, two suppliers, here are the lines") and approves, edits or rejects each one. Only approved orders are sent, and each is logged as open until it is received.

That last step is what makes this safe for a small business. The automation removes the scrolling and copying; a person still makes the buying decision.

## What do you need in place before automating?

Most of the effort is in the data, not the automation itself. Before anything is built, check that you have:

- **One stock list that people actually update.** If goods in and goods out are recorded late or in different places, the reorder logic will be working with wrong numbers. We covered keeping stock consistent in [syncing a stock spreadsheet with an online shop](/blog/sync-stock-spreadsheet-online-shop).
- **A preferred supplier for each item**, with their item code, price, pack size and minimum order.
- **A reorder point and a usual order quantity per item.** These can start as sensible guesses and be adjusted later. You do not need a forecasting model to begin.
- **A record of open orders**, even a simple sheet with item, quantity, supplier and expected date.
- **A rule for who approves**, and what happens when they are away.

If these do not exist yet, writing them down is a useful exercise on its own, and it is often the part that takes longest.

## How are orders actually sent to suppliers?

This depends on the supplier, and most businesses have a mix.

- **Email with a PDF or spreadsheet attached** is the most common and the easiest to automate. The order is generated in your layout and sent from a shared purchasing address.
- **Supplier portals** that need someone to log in and click through are harder. Some offer a way to upload a file or connect directly; where they do not, the automation can prepare the list and a person enters it.
- **Direct connections** between systems exist with some larger wholesalers. They are worth using where available, but you rarely need them to get most of the benefit.

It is fine for the automation to handle three suppliers fully and leave the awkward fourth one as a prepared list. Partial automation that is reliable beats full automation that keeps breaking.

## Where should a person stay involved?

Some purchasing decisions need judgement that a spreadsheet does not have:

- **Seasonal or one-off demand.** A big project, a promotion or a holiday period changes what you need. A person should be able to adjust quantities before approving.
- **Price changes.** If a supplier's price has moved noticeably since the last order, the draft should flag it rather than send it quietly.
- **New or changed suppliers.** Switching supplier, or trying a new one, should be a deliberate decision.
- **Large orders.** A simple rule, such as a second approval above a certain amount, protects you from a typo turning into a pallet of the wrong thing.

An AI agent can help around the edges here, for example by reading supplier order confirmations and updating expected delivery dates, or by flagging an unusual quantity. It should not be placing orders on its own.

## When is it not worth automating purchase orders?

Be honest about the size of the problem. If you order from two suppliers once a week and it takes twenty minutes, a clear checklist and a tidy spreadsheet are probably enough. Automation starts to pay off when you have many items, several suppliers, frequent orders or real costs from stockouts and double orders.

It is also not worth it while your stock figures are unreliable. In that case, spend the effort on recording goods in and out properly first. Once the numbers are right, the purchasing automation is a fairly small step on top.

## The short version

Set reorder points, keep a list of open orders, and let an automation turn low stock into draft orders grouped by supplier. Keep a person on the approval step, and flag price changes and large orders. Start with the suppliers that accept email, and leave the awkward ones for later.

If you want to see how an agent handles routine paperwork and passes unclear cases to a person, try the [live demo](/demo). If you are thinking about automating your own purchasing, you can [book a call](https://cal.com/swiftrix) to talk it through.
