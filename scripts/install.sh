#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
SKILLS_ROOT="$REPO_ROOT/skills"
INDEX_FILE="$REPO_ROOT/index.json"
DESTINATION="${CODEX_SKILLS_DIR:-$HOME/.agents/skills}"
REQUESTED_SKILL=""
REQUESTED_BUNDLE=""
LIST_BUNDLES=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --bundle)
      REQUESTED_BUNDLE="${2:-}"
      shift 2
      ;;
    --list-bundles)
      LIST_BUNDLES=1
      shift
      ;;
    --dest|--destination)
      DESTINATION="${2:-}"
      shift 2
      ;;
    *)
      REQUESTED_SKILL="$1"
      shift
      ;;
  esac
done

list_bundles() {
  node -e "
    const fs = require('fs');
    const idx = JSON.parse(fs.readFileSync(process.argv[1], 'utf8'));
    console.log('Available bundles:');
    for (const [k, b] of Object.entries(idx.bundles || {})) {
      console.log('  - ' + k + ' (' + b.skills.length + ' skills): ' + b.description);
    }
  " "$INDEX_FILE"
}

if [[ "$LIST_BUNDLES" -eq 1 ]]; then
  list_bundles
  exit 0
fi

if [[ -n "$REQUESTED_SKILL" && -n "$REQUESTED_BUNDLE" ]]; then
  echo "Specify either a skill name or --bundle, not both." >&2
  exit 1
fi

mkdir -p "$DESTINATION"

install_one() {
  local name="$1"
  local source="$SKILLS_ROOT/$name"
  local target="$DESTINATION/$name"

  if [[ ! -d "$source" ]]; then
    echo "Unknown skill: $name" >&2
    exit 1
  fi
  if [[ -e "$target" ]]; then
    echo "Target already exists: $target" >&2
    echo "Remove it deliberately before reinstalling." >&2
    exit 1
  fi
  cp -R "$source" "$target"
  echo "Installed $name -> $target"
}

if [[ -n "$REQUESTED_BUNDLE" ]]; then
  while IFS= read -r skill_name; do
    [[ -n "$skill_name" ]] && install_one "$skill_name"
  done < <(node -e "
    const fs = require('fs');
    const idx = JSON.parse(fs.readFileSync(process.argv[1], 'utf8'));
    const b = idx.bundles && idx.bundles[process.argv[2]];
    if (!b) {
      console.error('Unknown bundle: ' + process.argv[2] + '. Available: ' + Object.keys(idx.bundles || {}).join(', '));
      process.exit(1);
    }
    console.log(b.skills.join('\n'));
  " "$INDEX_FILE" "$REQUESTED_BUNDLE")
elif [[ -n "$REQUESTED_SKILL" ]]; then
  install_one "$REQUESTED_SKILL"
else
  while IFS= read -r source; do
    install_one "$(basename "$source")"
  done < <(find "$SKILLS_ROOT" -mindepth 1 -maxdepth 1 -type d | sort)
fi

echo "Restart your AI agent if the skills do not appear automatically."
