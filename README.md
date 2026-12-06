# SMASH

The website of SMASH, an immersive experience studio in Stockholm:
[smash.studio](https://smash.studio).

- `web/`: the site (Eleventy). `npm install`, then `npm run dev` in `web/`. A push to `main`
  builds and deploys it with GitHub Pages (`.github/workflows/pages.yml`).
- `.pages.yml`: the projects, offerings, team and clients, editable in the browser with
  [Pages CMS](https://app.pagescms.org). Each save is a commit to `main`, so it deploys.
- The identity page is its own repo, [smash-identity](https://github.com/jonasjohansson/smash-identity), at
  [identity.smash.studio](https://identity.smash.studio); the site's `/identity/` addresses send visitors there.
