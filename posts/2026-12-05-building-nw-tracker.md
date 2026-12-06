---
title: Notes on building nw-tracker
description: Placeholder post. How a daily net-worth snapshot comes together.
date: 2026-12-05
# Draft: not built, not listed, not in the feed.
permalink: false
eleventyExcludeFromCollections: true
---

*This is a placeholder post, to be replaced.*

[nw-tracker](https://nw-demo.crfrsr.io/?src=blog) values every account daily at
market prices. This post will cover how it's built.

![nw-tracker dashboard with fictional data](/nw-tracker.jpg)

## The daily job

Each night a job pulls balances and prices, then writes one snapshot per account:

```js
for (const account of accounts) {
  const balance = await account.provider.fetchBalance();
  const price = await prices.get(account.currency, today);
  await snapshots.insert({ account: account.id, date: today, value: balance * price });
}
```

## What's next

1. Write the real post.
2. Delete this one.
