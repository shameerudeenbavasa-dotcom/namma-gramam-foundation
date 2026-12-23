# Deploying to the Oracle server

Every push to `main` runs `.github/workflows/deploy-oracle.yml`: it builds the site for the domain
root (`BASE_PATH=/`) and copies `dist/` to `/var/www/nammagramam/` on the Oracle VM with rsync.
nginx serves that folder using `deploy/nginx-nammagramam.conf` at **https://ngf.euvantage.co.in**,
a public preview address until the site moves to its own domain.

Make corrections in this repository, not on the server: each deploy replaces the server folder.

## One-time setup

Run these on your Mac (where `ssh wcc` already logs in to the server).

**1. Create a user and a key that can only change the website folder**

`ngf-deploy` has no password and no sudo, and `rrsync` lets its key do nothing except copy files into that one folder.

```bash
ssh-keygen -t ed25519 -N "" -C "ngf-github-deploy" -f ~/.ssh/ngf_deploy
ssh wcc 'command -v rrsync || sudo apt-get install -y rsync; sudo useradd --create-home --shell /bin/bash ngf-deploy; sudo install -d -m 700 -o ngf-deploy -g ngf-deploy /home/ngf-deploy/.ssh'
ssh wcc 'echo "restrict,command=\"$(command -v rrsync) -wo /var/www/nammagramam\" $(cat)" | sudo tee /home/ngf-deploy/.ssh/authorized_keys >/dev/null; sudo chown ngf-deploy: /home/ngf-deploy/.ssh/authorized_keys; sudo chmod 600 /home/ngf-deploy/.ssh/authorized_keys' < ~/.ssh/ngf_deploy.pub
```

**2. Create the web folder and the nginx site** (only on a new server: on the live one this would remove the HTTPS and control panel lines)

```bash
ssh wcc 'sudo mkdir -p /var/www/nammagramam && sudo chown -R ngf-deploy: /var/www/nammagramam && command -v rsync || sudo apt-get install -y rsync'
# run the next line from a clone of this repository, so deploy/nginx-nammagramam.conf exists
ssh wcc 'sudo tee /etc/nginx/sites-available/nammagramam >/dev/null' < deploy/nginx-nammagramam.conf
ssh wcc 'sudo ln -sf /etc/nginx/sites-available/nammagramam /etc/nginx/sites-enabled/nammagramam && sudo nginx -t && sudo systemctl reload nginx'
```

**3. Add the GitHub secrets** (repo → Settings → Secrets and variables → Actions → New repository secret)

| Name | Value |
| --- | --- |
| `ORACLE_HOST` | `wcclivestream.duckdns.org` |
| `ORACLE_USER` | `ngf-deploy` |
| `ORACLE_SSH_KEY` | everything printed by `cat ~/.ssh/ngf_deploy` |
| `ORACLE_KNOWN_HOSTS` | everything printed by `ssh-keyscan -t ed25519 wcclivestream.duckdns.org` |

On the **Variables** tab next to it, add `ORACLE_PATH` with the value `/`. The key sees the website folder as `/`.

Then run **Actions → Deploy to Oracle server → Run workflow**.

**4. Point the address at the server** (Cloudflare → euvantage.co.in → DNS → Add record)

`A` record, name `ngf`, IPv4 `140.245.240.141`, proxy status **DNS only** (grey cloud).

**5. Switch nginx to the address and turn on HTTPS** (on the server)

```bash
sudo sed -i 's/^\(\s*server_name\).*/\1 ngf.euvantage.co.in;/' /etc/nginx/sites-available/nammagramam
sudo nginx -t && sudo systemctl reload nginx
command -v certbot || sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d ngf.euvantage.co.in --redirect
```

**Changing a server that still deploys as `ubuntu`**

Do step 1 with a new key, then `sudo chown -R ngf-deploy: /var/www/nammagramam`, change the two secrets `ORACLE_USER` and
`ORACLE_SSH_KEY`, and add the variable `ORACLE_PATH`. Run the deploy once. When it works, delete the line ending in
`ngf-github-deploy` from `/home/ubuntu/.ssh/authorized_keys`.

**Later: move to the NGF domain**

1. Change `server_name` here and on the server (with and without `www`), and point the domain's DNS `A` record at `140.245.240.141`.
2. Reload nginx, then run `sudo certbot --nginx -d <domain> -d www.<domain> --redirect`.
3. Change `SITE_URL` in `console/deploy/ngf-console.service` and install the control panel again (`console/README.md`).
   **The contact and volunteer forms refuse everything until this is done.** It accepts the address with and without `www`.
4. Change `SITE` in `site-files.ts`, so search engines get the new address, and deploy.
5. Send one test message and one test registration, and look for them in the panel.
