#!/bin/sh
# Usage: ./run-tests.sh smoke|regression|full
case "$1" in
  smoke) mvn test -Dgroups=smoke ;;
  regression) mvn test -Dgroups="smoke | pricing | routing" ;;
  full) mvn test ;;
  *) echo "Usage: $0 smoke|regression|full" >&2; exit 2 ;;
esac
