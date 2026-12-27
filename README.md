# Business website

A small website with a cost calculator, a live billing test, a sample report on public data and an enquiry form.

## Change the name, email or prices

Edit `config.json`. Every page uses it. When you save to `main`, Cloudflare Pages builds and publishes the site.

## Turn on the enquiry form

1. Follow the steps in the operating manual to set up `enquiries/Enquiries.gs` in your Google Sheet.
2. Paste the web app address into `ENQUIRY_URL` in `config.json`.

Until then, the form opens the visitor's email app and says that nothing has been sent yet.

## Cloudflare Pages settings

| Setting | Value |
| --- | --- |
| Build command | `node build.mjs` |
| Output folder | `dist` |

## Build it on a computer

```bash
node build.mjs
```
