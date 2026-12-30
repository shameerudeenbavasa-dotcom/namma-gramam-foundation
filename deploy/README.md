# Deploying to the Oracle server

Every push to `main` runs `.github/workflows/deploy-oracle.yml`: it builds the site for the domain
root (`BASE_PATH=/`) and copies `dist/` to `/var/www/nammagramam/` on the Oracle VM with rsync.
nginx serves that folder using `deploy/nginx-nammagramam.conf` at **https://www.nammagramam.org**.
Until 30 December 2026 the site was at ngf.euvantage.co.in, a preview address.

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

**2. Create the web folder** (only on a new server)

```bash
ssh wcc 'sudo mkdir -p /var/www/nammagramam /var/www/letsencrypt && sudo chown -R ngf-deploy: /var/www/nammagramam && command -v rsync || sudo apt-get install -y rsync'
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

**4. Point the address at the server** (GoDaddy → nammagramam.org → DNS)

`A` record, name `@`, value `140.245.240.141`. `www` is a `CNAME` to `nammagramam.org`. Leave the `MX` and `TXT` records alone: they
belong to NGF's email at Zoho.

**5. Get the certificate, then install the nginx site**

The site file names the certificate, so nginx refuses it before the certificate exists. For the first certificate, let port 80 serve
`/.well-known/acme-challenge/` from `/var/www/letsencrypt` for both names, as the first block of the site file does. Install the
control panel first on a new server (`console/README.md`), because the site file includes its nginx part.

```bash
sudo certbot certonly --webroot -w /var/www/letsencrypt --cert-name nammagramam.org -d www.nammagramam.org -d nammagramam.org --deploy-hook 'systemctl reload nginx'
```

Then, from a clone of this repository:

```bash
ssh wcc 'sudo tee /etc/nginx/sites-available/nammagramam >/dev/null' < deploy/nginx-nammagramam.conf
ssh wcc 'sudo ln -sf /etc/nginx/sites-available/nammagramam /etc/nginx/sites-enabled/nammagramam && sudo nginx -t && sudo systemctl reload nginx'
```

**Changing a server that still deploys as `ubuntu`**

Do step 1 with a new key, then `sudo chown -R ngf-deploy: /var/www/nammagramam`, change the two secrets `ORACLE_USER` and
`ORACLE_SSH_KEY`, and add the variable `ORACLE_PATH`. Run the deploy once. When it works, delete the line ending in
`ngf-github-deploy` from `/home/ubuntu/.ssh/authorized_keys`.

**If the address changes again**

Change it in `deploy/nginx-nammagramam.conf`, in `SITE_URL` in `console/deploy/ngf-console.service` and in `SITE` in `site-files.ts`.
**The forms refuse everything while `SITE_URL` is not the address visitors use.** It accepts the address with and without `www`.
