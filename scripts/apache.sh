#!/bin/sh
# Serves dist/ with Apache and its .htaccess, like the OVH web hosting, on http://localhost:${PORT:-8088}.
# Run `pnpm build` first. Stop with Ctrl-C.
set -eu

cd "$(dirname "$0")/.."
[ -f dist/.htaccess ] || { echo "dist/.htaccess not found: run pnpm build first" >&2; exit 1; }

exec docker run --rm --name rualens-docs-apache -p "${PORT:-8088}:80" \
  -v "$PWD/dist:/usr/local/apache2/htdocs:ro" \
  httpd:2.4 sh -c '
    conf=/usr/local/apache2/conf/httpd.conf
    sed -i \
      -e "s/^#\(LoadModule rewrite_module\)/\1/" \
      -e "s/^#\(LoadModule headers_module\)/\1/" \
      -e "s/^#\(LoadModule deflate_module\)/\1/" \
      -e "s/^#\(LoadModule expires_module\)/\1/" \
      -e "/<Directory \"\/usr\/local\/apache2\/htdocs\">/,/<\/Directory>/ s/AllowOverride None/AllowOverride All/" \
      "$conf"
    exec httpd-foreground'
