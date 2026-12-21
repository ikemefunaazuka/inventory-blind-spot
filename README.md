# The Inventory Blind Spot

Three warehouses, one product, three different answers. This is the small demo from Case Study 1 of my Build in Public series:
a real-time stock dashboard where every screen shows the same number.

It is a teaching version rebuilt for the video. The numbers are examples, and it contains no client data or client code.

## Run it

Needs Node 20 or newer. There is nothing to install.

```bash
npm start      # http://localhost:4100
npm test
```

Open the page in two windows, send 20 cartons from North to South, and watch both change together.
Then try to send 500.

## The idea

The app never stores a stock count. It stores **movements** (received, sold, transferred), and the count is the sum of them.
If a number looks wrong, you can read the list and see why.

| File | What it shows |
| --- | --- |
| `ledger.js` | The rules: stock as a sum, a transfer as two movements saved together, no sending more than you have |
| `server.js` | One place to write, and live updates to every open screen (Server-Sent Events) |
| `public/app.js` | A screen that draws what the server says and does no maths of its own |
| `test/ledger.test.js` | Proof that a refused transfer writes nothing |

## Before you use this for real

Movements live in memory here, so a restart clears them. A real system needs a database with a transaction around each transfer,
sign-in and permissions, and a stock take that is recorded as its own movement.

## License

MIT, see [LICENSE](LICENSE).

Made by Precious Ikemefuna Azuka.
