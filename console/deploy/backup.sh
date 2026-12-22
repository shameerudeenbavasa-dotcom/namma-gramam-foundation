#!/bin/bash
# Copies the NGF control panel's stories, photos and accounts from the Oracle server every night (see crontab -l).
# Keeps the newest 30 copies. The result of the last run is in ~/ngf-backups/LAST-RESULT.txt
# Restore: copy a file to the Oracle server, then there:
#   sudo systemctl stop ngf-console && sudo tar -xzpf FILE -C /var/lib/ngf && sudo chown -R ngf-console: /var/lib/ngf && sudo systemctl start ngf-console
set -uo pipefail
umask 077
DIR="$HOME/ngf-backups"; mkdir -p "$DIR"
NEW="$DIR/.new"; ERR="$DIR/.error"; NAME="$DIR/ngf-$(date -u +%Y%m%d-%H%M%S).tgz"
fail() { echo "FAILED $(date -u '+%F %T') UTC: $1" | tee "$DIR/LAST-RESULT.txt" >&2; tail -3 "$ERR" >&2; rm -f "$NEW"; exit 1; }
for try in 1 2 3; do
  ssh -n -i "$HOME/.ssh/ngf_backup" -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=20 -o ServerAliveInterval=15 \
    -o StrictHostKeyChecking=yes -o UserKnownHostsFile="$HOME/.ssh/ngf_backup_host" ubuntu@wcclivestream.duckdns.org >"$NEW" 2>"$ERR" && break
  [ "$try" = 3 ] && fail "could not copy from the Oracle server"
  sleep "${RETRY_WAIT:-120}"
done
LIST=$(tar -tzf "$NEW" 2>>"$ERR") || fail "the copy is damaged"
for f in ./people.json ./public/content/site.json; do grep -qxF "$f" <<<"$LIST" || fail "the copy has no $f"; done
mv "$NEW" "$NAME"; rm -f "$ERR"
ls -1 "$DIR"/ngf-*.tgz | sort | head -n -30 | xargs -r rm --
echo "OK $(date -u '+%F %T') UTC: $(basename "$NAME"), $(du -h "$NAME" | cut -f1), $(wc -l <<<"$LIST") items, $(ls -1 "$DIR"/ngf-*.tgz | wc -l) copies kept" | tee "$DIR/LAST-RESULT.txt"
