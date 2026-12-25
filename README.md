# Canvas & Pack · Bag shop API

A small storefront with products and customer avatars. It works, but the operations team has concerns. Start with the [audit tickets](AUDIT_BRIEF.md).

Choose **Use this template** on GitHub, clone your copy, then run:

```sh
npm ci
npm run happy
npm run audit
```

Use Node 22.13+. Expect passing happy-path tests and three failing tickets. `npm test` runs both suites. `npm start` serves http://127.0.0.1:3102.

The document database and object storage are in-memory simulators. Everything runs locally, and restarting resets the data.

## API

| Route | Purpose |
| --- | --- |
| `GET /api/products` | List the catalog |
| `POST /api/products` | Create a product: multipart fields `name`, `price` and file `image` |
| `GET /api/products/:id/image` | Product image |
| `POST /api/users/:id/avatar` | Replace an avatar: multipart file `avatar` |
| `GET /api/users/:id/avatar` | User avatar |
| `GET /media/:key` | Read a stored object |

## Team conventions

- A stored file is described in the database as `{ storageKey, contentType, byteSize, sha256 }`, where `sha256` is a hex digest. Products keep this in `image`, users in `avatar`.
- Each catalog entry exposes an `imageUrl` that the browser can load.
- Uploads may be PNG, JPEG or WebP, up to 2 MB (2 × 1024 × 1024 bytes).
- Keep the route paths, the upload field names and the `createApp({ db, objectStore })` signature. The tests use them.

Ticket #203 is easiest to finish after #201.

## Track your work on GitHub

Choose **Use this template** on GitHub and open your own repository. Make sure Issues and Actions are enabled there.

In your copy, open **Actions** and select **Set up lab issues**. Choose **Run workflow** on the default branch, then open **Issues**. Each assignment matches a numbered audit test. Close it when the acceptance criteria pass.

You can run setup again to add missing tickets. It leaves existing issues and closed work alone. The workflow skips the Aquarius Shift organization.
