# SwissKnife website

Landing page and download site for SwissKnife on Cardputer Zero.

## Local preview

```bash
npm ci
npm run dev
```

## Publish the website

The workflow in `.github/workflows/pages.yml` builds and deploys the site after every push to `main`.

For the first publication:

```bash
git add .
git commit -m "Publish SwissKnife website"
git push -u origin main
```

In the repository settings, open **Pages** and select **GitHub Actions** as the source. The repository must allow public GitHub Pages if the website is intended for anonymous visitors.

## Publish a downloadable release

Every release must include the Debian package under the stable asset name:

```text
swissknife-cardputer_arm64.deb
```

The website uses this permanent URL, which redirects to that asset in the newest published release:

```text
https://github.com/C5Lab/SwissKnife-Pages/releases/latest/download/swissknife-cardputer_arm64.deb
```

Using GitHub CLI, create the first release with:

```bash
gh release create v0.2.39 \
  release-assets/swissknife-cardputer_arm64.deb \
  --title "SwissKnife v0.2.39" \
  --generate-notes
```

For later versions, replace the ignored file in `release-assets/`, choose a new tag, and keep the uploaded asset filename unchanged.
