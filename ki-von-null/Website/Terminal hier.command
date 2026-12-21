#!/bin/zsh
# Doppelklick: öffnet ein Terminal im Ordner mein-code, mit aktiver venv (~/.ki-venv).
KURS="$(cd "$(dirname "$0")/.." && pwd)"
TMPZ="$(mktemp -d)"
cat > "$TMPZ/.zshrc" << ZEOF
[ -f "\$HOME/.zshrc" ] && source "\$HOME/.zshrc"
cd "$KURS/mein-code"
if [ -f "\$HOME/.ki-venv/bin/activate" ]; then
  source "\$HOME/.ki-venv/bin/activate"
  echo "KI von Null: venv aktiv (\$(python --version)), Ordner: mein-code"
else
  echo "KI von Null: Noch keine venv unter ~/.ki-venv. Lektion L01 zeigt, wie du sie anlegst."
fi
ZEOF
ZDOTDIR="$TMPZ" exec zsh -i
