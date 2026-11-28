#!/bin/sh
# Formats the file Claude has just written or edited, like the user's editor does on save.
# Claude Code passes the tool call as JSON on stdin.
edited_file=$(jq -r '.tool_input.file_path // empty')

# Files outside the project (Claude's memory, scratchpad) follow no project formatting.
case "$edited_file" in
  "$CLAUDE_PROJECT_DIR"/*) ;;
  *) exit 0 ;;
esac

# --ignore-unknown: skip files Prettier cannot format; .prettierignore is still applied.
cd "$CLAUDE_PROJECT_DIR" && pnpm exec prettier --write --ignore-unknown "$edited_file" > /dev/null
