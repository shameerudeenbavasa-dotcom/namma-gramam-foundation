#!/bin/bash
# Installs or updates the control panel. Run on the server from a copy of console/:  sudo bash deploy/install.sh
# Stories, pictures and accounts in /var/lib/ngf are never touched.
set -euo pipefail
cd "$(dirname "$0")/.."
SITE=/etc/nginx/sites-available/nammagramam
id ngf-console >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin ngf-console
install -d /opt/ngf-console/web
install -m 644 server.py /opt/ngf-console/
install -m 644 web/* /opt/ngf-console/web/
install -m 644 deploy/ngf-console.service /etc/systemd/system/
install -m 644 deploy/nginx-ngf-console.conf /etc/nginx/snippets/ngf-console.conf
systemctl daemon-reload
systemctl enable --quiet ngf-console
systemctl restart ngf-console
for i in $(seq 20); do curl -fsS -o /dev/null http://127.0.0.1:4200/console/ 2>/dev/null && break; [ "$i" = 20 ] && { echo "The control panel did not start:"; journalctl -u ngf-console -n 20 --no-pager; exit 1; }; sleep 0.5; done
if ! grep -q 'snippets/ngf-console.conf' "$SITE"; then
  cp -p "$SITE" "/root/nammagramam.nginx.$(date +%Y%m%d-%H%M%S)"
  cp -p "$SITE" /tmp/nammagramam.before
  sed -i '0,/root \/var\/www\/nammagramam;/s||&\n    include snippets/ngf-console.conf;|' "$SITE"
  if ! nginx -t 2>/tmp/nginx-test; then cat /tmp/nginx-test; cp -p /tmp/nammagramam.before "$SITE"; echo "nginx refused the change, so it was put back."; exit 1; fi
  rm -f /tmp/nammagramam.before /tmp/nginx-test
fi
nginx -t 2>/dev/null && systemctl reload nginx
echo "The control panel is running."
