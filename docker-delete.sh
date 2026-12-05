#!/usr/bin/env sh

set -eu

FORCE=false
if [ "${1:-}" = "--force" ]; then
  FORCE=true
fi

if ! docker compose version >/dev/null 2>&1; then
  echo "Error: Docker Compose is not available." >&2
  exit 1
fi

if [ "$FORCE" != true ]; then
  echo "This action will remove OptionsLab containers, volumes, networks, and images."
  echo "All MySQL data will be permanently deleted."
  printf "Continue? [y/N] "
  read -r answer
  case "$answer" in
    y|Y|yes|YES|Yes) ;;
    *)
      echo "Operation cancelled."
      exit 0
      ;;
  esac
fi

echo "Removing the OptionsLab Docker stack..."
docker compose down --rmi all --volumes --remove-orphans

echo "Removing additional OptionsLab-tagged images..."
docker images --format '{{.Repository}}:{{.Tag}} {{.ID}}' |
  awk '$1 ~ /^optionslab:/ { print $2 }' |
  sort -u |
  while IFS= read -r image_id; do
    if [ -n "$image_id" ]; then
      docker rmi "$image_id" >/dev/null 2>&1 || true
    fi
  done

echo "OptionsLab cleanup completed."
