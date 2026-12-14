# ZIFEX website (static, multi-page)

Open index.html to preview locally. Folder map:

  index.html, about.html, contact.html, 404.html
  services/   index.html + one page per service (networking-firewall.html, cloud-security.html, ...)
  courses/    index.html  
  products/   index.html  
  blog/       index.html  
  assets/     css/style.css, js/site.js, img/favicon.svg
  CNAME (zifex.online), robots.txt, sitemap.xml, .nojekyll

Contact details live in each page's header/footer and contact.html (email, phone, WhatsApp, LinkedIn).
To change them everywhere, ask Claude to rebuild, or search and replace across the folder.

## Admin panel (https://zifex.online/admin/)
Add, edit, hide, reorder and delete services, courses, products and blog posts.
Everything is stored in data/content.json; pictures go to assets/uploads/.
Login: password + 6-digit authenticator code (no GitHub token in the browser).

## Setup (Netlify, connected to the GitHub repo)
1. Push this folder to its own GitHub repo, then Netlify > Add new project > Import from Git.
2. GitHub > Settings > Developer settings > Fine-grained tokens: ONLY this repo, Contents = Read and write, with expiry.
3. Run once on your computer:  node tools/setup.js "a-long-strong-password"
   It prints ADMIN_PASSWORD_HASH, ADMIN_TOTP_SECRET and SESSION_SECRET.
   Add the secret to Google/Microsoft Authenticator (add key manually).
4. Netlify > Project configuration > Environment variables: ADMIN_PASSWORD_HASH, ADMIN_TOTP_SECRET, SESSION_SECRET,
   GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH (main). Then Deploys > Clear cache and deploy site.
5. Domain: Netlify > Domain management > add zifex.online; at your DNS provider use the records Netlify shows.
6. Open /admin/ and sign in.
Never put the token, hash or secrets in a file or in GitHub.
