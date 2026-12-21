# Deploying to the Oracle server

Every push to `main` runs `.github/workflows/deploy-oracle.yml`: it builds the site for the domain
root (`BASE_PATH=/`) and copies `dist/` to `/var/www/nammagramam/` on the Oracle VM with rsync.
nginx serves that folder for `nammagramam.org` using `deploy/nginx-nammagramam.conf`.

Make corrections in this repository, not on the server: each deploy replaces the server folder.

## One-time setup

Run these on your Mac (where `ssh wcc` already logs in to the server).

**1. Create a deploy-only key and allow it on the server**

```bash
ssh-keygen -t ed25519 -N "" -C "ngf-github-deploy" -f ~/.ssh/ngf_deploy
ssh wcc 'echo "restrict $(cat)" >> ~/.ssh/authorized_keys' < ~/.ssh/ngf_deploy.pub
```

**2. Create the web folder and the nginx site**

```bash
ssh wcc 'sudo mkdir -p /var/www/nammagramam && sudo chown ubuntu:ubuntu /var/www/nammagramam && command -v rsync || sudo apt-get install -y rsync'
# run the next line from a clone of this repository, so deploy/nginx-nammagramam.conf exists
ssh wcc 'sudo tee /etc/nginx/sites-available/nammagramam >/dev/null' < deploy/nginx-nammagramam.conf
ssh wcc 'sudo ln -sf /etc/nginx/sites-available/nammagramam /etc/nginx/sites-enabled/nammagramam && sudo nginx -t && sudo systemctl reload nginx'
```

**3. Add the GitHub secrets** (repo → Settings → Secrets and variables → Actions → New repository secret)

| Name | Value |
| --- | --- |
| `ORACLE_HOST` | `wcclivestream.duckdns.org` |
| `ORACLE_USER` | `ubuntu` |
| `ORACLE_SSH_KEY` | everything printed by `cat ~/.ssh/ngf_deploy` |
| `ORACLE_KNOWN_HOSTS` | everything printed by `ssh-keyscan -t ed25519 wcclivestream.duckdns.org` |

Then run **Actions → Deploy to Oracle server → Run workflow**.

**4. Point the domain at the server** (GoDaddy → nammagramam.org → DNS)

- `A` record, name `@`, value `140.245.240.141`
- `CNAME` record, name `www`, value `nammagramam.org`

**5. Turn on HTTPS** once the domain resolves to the server

```bash
ssh wcc 'sudo certbot --nginx -d nammagramam.org -d www.nammagramam.org'
```
