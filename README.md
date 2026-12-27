# FutureMail for TypeScript and JavaScript

Send and receive email from your application with the [FutureMail API](https://futuremail.dev/developers).
The client supports Node.js 20+ and Bun. Keep your API key on the server.

## Build and install

Clone this repository and build a local package with Bun. These commands do not require access to any private packages.

```sh
bun install
bun run typecheck
bun test
bun pm pack
```

From your application, run `bun add /path/to/futuremail-sdk-0.1.0.tgz` with the path to the generated archive.

## Send a test email

Set `FUTUREMAIL_API_KEY` and replace the sender with an address on your verified domain.
The test recipient simulates delivery.

```ts
import { FutureMail } from "@futuremail/sdk";

const mail = new FutureMail({ apiKey: process.env.FUTUREMAIL_API_KEY });
const message = await mail.emails.send({
  from: "hello@yourdomain.com",
  to: "delivered@test.futuremail.dev",
  subject: "Test",
  text: "Hello",
});
console.log(message.id);
```

Use `await mail.emails.waitFor({ timeout: 30 })` to wait for an inbound message.
The client defaults to `https://api.futuremail.dev`. Set `FUTUREMAIL_API_URL` for a different endpoint.

## Source and license

This repository mirrors [FutureMail on Durango Source](https://durango.sh/source/complexia/futuremail-typescript).
The client, API types and tests are synchronized together. The unit tests use simulated responses.
Licensed under [MIT](LICENSE).
