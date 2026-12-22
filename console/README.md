# Control panel

`https://ngf.euvantage.co.in/console/` lets NGF's own team add and change stories (English and Tamil) and the
site's pictures. It is not linked from the site and search engines are told not to list it, but the
sign-in is what protects it: this repository is public, so treat the address as known.

- `server.py`: the service. Python standard library only. Runs as `ngf-console` on port 4200, behind nginx.
- `web/`: the pages. `app.js` is the panel, `helper.js` the assistant. The assistant follows fixed steps; it is not an AI.
- `/var/lib/ngf`: everything saved. `public/content/` is what visitors can read. Accounts, drafts and the
  last 100 versions are private. **This folder is the only copy, so include it in backups.**

## Install or update

```bash
rsync -a --delete console/ wcc:ngf-console-new/ && ssh -t wcc 'sudo bash ngf-console-new/deploy/install.sh'
```

## Add the first person, or reset a password

Prints a one-time link that works for 7 days. The person chooses their own password.

```bash
ssh -t wcc 'sudo -u ngf-console python3 /opt/ngf-console/server.py invite "Name" owner'
```

An `owner` can add and remove people in the panel. An `editor` can change stories and pictures.
