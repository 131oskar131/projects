#!/bin/zsh
# Doppelklick: öffnet ein Terminal im Ordner mein-code, mit aktiver venv (~/.ki-venv).
KURS="$(cd "$(dirname "$0")/.." && pwd)"
TMPZ="$(mktemp -d)" || exit 1
cat > "$TMPZ/.zshrc" << ZEOF
[ -f "\$HOME/.zshrc" ] && source "\$HOME/.zshrc"
cd "$KURS/mein-code"
if [ -f "\$HOME/.ki-venv/bin/activate" ]; then
  source "\$HOME/.ki-venv/bin/activate"
  echo "KI von Null: venv aktiv (\$(python --version)), Ordner: mein-code"
else
  echo "KI von Null: Noch keine venv unter ~/.ki-venv. Lektion L00 zeigt, wie du sie anlegst."
fi
# Verlauf wie gewohnt in ~/.zsh_history (macOS legt ihn sonst in den Hilfsordner), Hilfsordner aufräumen
[[ "\$HISTFILE" == "$TMPZ"* ]] && HISTFILE="\$HOME/.zsh_history"
unset ZDOTDIR
rm -f "$TMPZ/.zshrc"; rmdir "$TMPZ" 2>/dev/null
ZEOF
ZDOTDIR="$TMPZ" exec zsh -i
