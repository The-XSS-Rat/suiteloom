#!/bin/sh
# Usage: ./run-tests.sh smoke|regression|full
for project in Booking.NUnitTests Booking.XunitTests; do
  case "$1" in
    smoke) dotnet test "$project" --filter "Category=Smoke" ;;
    regression) dotnet test "$project" --filter "Category=Smoke|Category=Availability|Category=Pricing" ;;
    full) dotnet test "$project" ;;
    *) echo "Usage: $0 smoke|regression|full" >&2; exit 2 ;;
  esac
done
