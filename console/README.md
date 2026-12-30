# Control panel

`https://ngf.euvantage.co.in/console/` lets NGF's own team add and change stories, programs and events (English and Tamil),
the site's pictures and texts, and the numbers on the home page, and show or hide the leadership, inspiring leaders and partner sections. It is not linked from the site and search engines are told not to list it, but the
sign-in is what protects it: this repository is public, so treat the address as known.

- `server.py`: the service. Python standard library only. Runs as `ngf-console` on port 4200, behind nginx.
- `web/`: the pages. `app.js` is the panel, `helper.js` the assistant. The assistant follows fixed steps; it is not an AI.
- `/var/lib/ngf`: everything saved. `public/content/` is what visitors can read. Accounts, drafts and the
  last 100 versions (`history.json` and `versions/`) are private, and so are visitors' messages, volunteers and
  event participants (`messages.json`, `volunteers.json`, `participants.json`). It is backed up every night (see below).

## Install or update

```bash
rsync -a --delete console/ wcc:ngf-console-new/ && ssh -t wcc 'sudo bash ngf-console-new/deploy/install.sh'
```

## Add the first person, or reset a password

Prints a one-time link that works for 7 days. The person chooses their own password.

```bash
ssh -t wcc 'sudo -u ngf-console python3 /opt/ngf-console/server.py invite "Name" owner'
```

An `owner` can add and remove people in the panel. An `editor` can change the website, read messages and see volunteers and participants.
Accounts with the old role `approver` (for approving the Tamil text, finished in December 2026) can no longer sign in.

## Email alerts

A main admin turns them on in the panel under **People**, with a Gmail or Zoho Mail address and its app password.
For Zoho the panel tries Zoho's India, international and EU servers in turn and remembers the one that accepts the login. Alerts say how many
messages, volunteers and participants are new, never who they are, and come at most once in ten minutes. A failed alert is tried
again, and the panel shows the reason. The setting, with the app password, is in `/var/lib/ngf-mail/alerts.json`,
which is not in the backup: after a restore on a new server, turn the alerts on again.

## Backup

`deploy/backup.sh` runs every night at 20:30 UTC (2:00 am in India) on a second server, from that user's crontab. It fetches
`/var/lib/ngf` with a key that can do nothing else and keeps the newest 30 copies. The copies hold visitors'
messages, volunteers' and participants' details and password hashes, so keep them private. The top of the script says how to restore one.
