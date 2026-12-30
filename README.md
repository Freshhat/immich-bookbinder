# immich-bookbinder

**Turn your [Immich](https://immich.app) library into a printed photo book.** Pick an album or a trip, and immich-bookbinder chooses the best photos, lays them out as a real book and gives you PDFs ready to print. It runs in one container next to your Immich server.

It is for people who host their own photos and want a book on the shelf without sorting thousands of pictures by hand, or uploading them all to a photo service.

**Status:** ready to use. The interface and the printed books are available in English and German.

## From library to book

1. **Connect** your Immich server with an API key. The app only reads: it never changes anything in Immich.
2. **Choose** where the photos come from: an album, a trip, people, a pet or a search such as "sunset at the beach".
3. **Review** the selection. Every photo says why it is in or out, and one click changes it.
4. **Edit** the pages. The book is already laid out with chapters, captions and a cover; change as much or as little as you like.
5. **Print or share**: download the PDFs, order a copy, or send friends a link.

## What it can do

- **Finds trips for you.** It spots your days away from home from dates and places, and suggests them as books.
- **Picks the good ones.** Blurred shots and near-duplicates drop out, and the choice is spread across days and places, so 3,600 holiday photos still fit in one book. [How photos are picked](docs/selection.md)
- **Lays out a real book.** Chapters by place, opening spreads, optional maps, and crops that keep faces in the picture. Choose from three themes.
- **Dates and places on the page.** Print the date, or date and place, small under every photo, or leave it out. If a photo has the wrong date, type over it.
- **Lets you take over.** Swap, crop, move and rotate photos, add text, and design any page or the cover by hand, with undo.
- **Makes PDFs that print shops accept.** All 46 CEWE FOTOBUCH products, Lulu hardcovers, or your own printer. Fonts are embedded, photos are sized for 300 ppi, and a check warns you before you order. [Print details](docs/print-specs.md)
- **Helps you order.** For CEWE, it names the product and gives you the two PDFs to upload. Lulu orders are quoted, placed and tracked in the app; you pay on lulu.com.
- **Shares safely.** A private link shows the book in the browser, with an optional password and expiry date. Your Immich server stays hidden.
- **Works without cloud services.** Lulu, notifications and [captions written by Claude](docs/ai.md) are optional and off until you set them up.

## Quick start

You need Docker with Compose and Immich 3.2 or later.

1. Create a folder for the app and, inside it, a data folder that the app may write to:

   ```sh
   mkdir -p immich-bookbinder/data && cd immich-bookbinder
   sudo chown 1000:1000 data
   ```

2. Save [`docker/compose.yaml`](docker/compose.yaml) there, and [`docker/.env.example`](docker/.env.example) as `.env`.
3. In `.env`, set `SECRET_KEY` (create one with `openssl rand -hex 32`), `ADMIN_PASSWORD` and your time zone `TZ`.
4. The compose file joins Immich's Docker network, `immich_default`. If yours has another name in `docker network ls`, change it at the end of the file.
5. Run `docker compose up -d`, open `http://<your-server>:3080` and log in with the admin password.
6. In **Settings**, enter the Immich address (`http://immich_server:2283` on the shared network) and an [API key](docs/immich-setup.md), then press **Test connection**.

Now choose **New book**. To order from Lulu or share outside your home, the app also needs a public HTTPS address: see the [deployment guide](docs/deploy-dockge.md), which also covers Dockge, backups and updates.

## Guides

| For using it | For working on it |
|---|---|
| [Deployment, backups, updates](docs/deploy-dockge.md) | [Development setup](docs/development.md) |
| [Immich API key](docs/immich-setup.md) | [Contributing](CONTRIBUTING.md) |
| [All settings in `.env`](docs/configuration.md) | [Roadmap](docs/roadmap.md) |
| [Ordering from Lulu](docs/lulu-setup.md) | [Design decisions](docs/design.md) |
| [Claude features and privacy](docs/ai.md) | [Security policy](SECURITY.md) |

## Credits and licence

This is a fork of a fork of [kcb064/immich-bookbinder](https://github.com/kcb064/immich-bookbinder), which built the app; that fork, by [gymnae](https://github.com/gymnae/immich-bookbinder), adds the CEWE formats. This version adds the German books, page reordering and better near-duplicate detection by [tvonessen](https://github.com/tvonessen/immich-bookbinder), a German interface and photo labels. The idea was proven by [ch1bo/immich-book](https://github.com/ch1bo/immich-book) ([why this is a separate project](docs/development.md#why-not-build-on-immich-book)).

Licensed under [AGPL-3.0-only](LICENSE). The bundled fonts are under the [SIL Open Font License](packages/pages/fonts/README.md).
