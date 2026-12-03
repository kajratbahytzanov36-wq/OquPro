#!/usr/bin/env bash
# Миграция мен RLS саясаттарын жергілікті PostgreSQL-де тексеру.
# Талап: PostgreSQL 14+ (initdb, pg_ctl, psql). Supabase auth схемасы stub-пен алмастырылады.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PGBIN="${PGBIN:-$(dirname "$(command -v initdb || ls -d /usr/lib/postgresql/*/bin/initdb | head -1)")}"
DIR="$(mktemp -d)"
PORT=${PORT:-55433}
run() { if [ "$(id -u)" = "0" ]; then su postgres -c "$*"; else bash -c "$*"; fi; }
[ "$(id -u)" = "0" ] && chown postgres "$DIR"
run "$PGBIN/initdb -D $DIR/data -A trust >/dev/null"
run "$PGBIN/pg_ctl -D $DIR/data -o '-k $DIR -p $PORT' -l $DIR/log start >/dev/null"
trap 'run "$PGBIN/pg_ctl -D $DIR/data stop -m fast >/dev/null"; rm -rf "$DIR"' EXIT
sleep 1
cat > "$DIR/stub.sql" <<'SQL'
create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create role anon; create role authenticated;
grant usage on schema auth to anon, authenticated;
SQL
cp "$ROOT"/supabase/migrations/*.sql "$ROOT/supabase/tests/rls_test.sql" "$DIR/"
[ "$(id -u)" = "0" ] && chown -R postgres "$DIR"
run "psql -h $DIR -p $PORT -d postgres -v ON_ERROR_STOP=1 -q -f $DIR/stub.sql $(for f in "$ROOT"/supabase/migrations/*.sql; do echo -n "-f $DIR/$(basename "$f") "; done) -f $DIR/rls_test.sql"
