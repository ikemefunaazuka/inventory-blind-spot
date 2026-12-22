# The Inventory Blind Spot

Ask a business with three warehouses how many cartons it has, and you can get three different answers. Nobody lied and nobody
made a mistake. Everyone was just looking at their own spreadsheet.

I ran into this problem in a real business, so I rebuilt a small version of the fix that you can run and pull apart. The numbers
here are made up, and there's no client data or client code in it.

## Try it

You'll need Node 20 or newer. There's nothing to install.

```bash
git clone https://github.com/ikemefunaazuka/inventory-blind-spot.git
cd inventory-blind-spot
npm start      # then open http://localhost:4100
```

Open that page in two windows side by side. Send 20 cartons from North to South in one, and watch the other change with it.
Then try to send 500 and see what happens.

## What's the trick?

The app never saves a stock count. It saves what happened: 80 came in, 7 were sold, 20 moved to South. The count is just the sum
of those lines.

So when a number looks wrong, you don't argue about it. You open the list and see why.

## Where to look

- `ledger.js` is the heart of it. A transfer is two lines saved together, so stock can't leave one place without arriving at the other.
- `server.js` is the one place everything gets written, and it tells every open screen when something changes.
- `public/app.js` draws what the server says. It does no maths of its own.
- `test/ledger.test.js` checks the rules, including that a refused transfer saves nothing. Run it with `npm test`.

## Before you use this for real

Everything lives in memory, so restarting the app clears it. For a real business you'd want a database with each transfer in a
transaction, sign-in with permissions, and stock takes saved as their own movement.

## Say hi

I'm Precious. I share builds like this on TikTok and X as **@ikemefunaazuka**, on YouTube as **@precious_ikemefuna_azuka**, and on
LinkedIn at **in/precious-ikemefuna-azuka**. If your stock numbers have ever disagreed with each other, I'd love to hear the story.

[MIT licence](LICENSE), so use it however you like.
