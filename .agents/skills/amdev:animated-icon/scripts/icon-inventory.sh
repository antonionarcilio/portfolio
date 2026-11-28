#!/usr/bin/env bash
# Inventário de ícones de apps/pro: o que já tem motion, onde cada .svg ainda é usado.
# Uso:
#   icon-inventory.sh catalog              # nomes do catálogo ANIMATED_ICONS + .svg de origem citado no código
#   icon-inventory.sh status               # cada .svg de _assets/icons: animado ou não, e quantos usos tem
#   icon-inventory.sh usages <nome-do-svg> # todo uso de um .svg (import, caminho em string, CSS, comentário)
#   icon-inventory.sh find <termo>         # procura um ícone por pedaço do nome (catálogo + .svg)
set -eu

PRO_DIR="$(git rev-parse --show-toplevel)/apps/pro"
SRC_DIR="$PRO_DIR/src"
ICONS_DIR="$SRC_DIR/_assets/icons"
CATALOG_DIR="$SRC_DIR/shared/components/animated-icon"
REGISTRY="$CATALOG_DIR/animated-icon-registry.ts"

# Chaves do registro, ex.: `'arrow-left': arrowLeftIcon` -> arrow-left
registry_names() {
  sed -n '/export const ANIMATED_ICONS/,/as const satisfies/p' "$REGISTRY" \
    | grep -oE "^\s+('[a-z0-9-]+'|[a-z]+):" | tr -d " :'"
}

# .svg de origem que os comentários do catálogo citam, ex.: `lucide-arrow-left.svg`
cited_sources() {
  grep -rhoE '[a-z0-9]+-[a-z0-9-]+\.svg' "$CATALOG_DIR" | sort -u
}

# Arquivos (fora o catálogo e o próprio .svg) que citam o nome do .svg; vazio = sem uso.
usage_lines() {
  grep -rn -- "$1" "$SRC_DIR" "$PRO_DIR/public" "$PRO_DIR/messages" 2>/dev/null \
    | grep -v "^$CATALOG_DIR" || true
}

case "${1:-}" in
  catalog)
    echo "# Nomes no catálogo (AnimatedIcon name=...)"; registry_names
    echo; echo "# .svg de origem citados nos comentários do catálogo"; cited_sources
    ;;
  status)
    cited="$(cited_sources)"
    for file in "$ICONS_DIR"/*.svg; do
      base="$(basename "$file")"
      uses="$(usage_lines "$base" | wc -l | tr -d ' ')"
      if grep -qx "$base" <<<"$cited"; then flag="ANIMADO (existe no catálogo)"; else flag="estático"; fi
      printf '%-42s %-30s usos: %s\n' "$base" "$flag" "$uses"
    done
    ;;
  usages)
    [ -n "${2:-}" ] || { echo "informe o nome do .svg, ex.: lucide-arrow-left.svg" >&2; exit 2; }
    usage_lines "$2"
    ;;
  find)
    [ -n "${2:-}" ] || { echo "informe um termo, ex.: arrow" >&2; exit 2; }
    echo "# catálogo"; registry_names | grep -i -- "$2" || echo "(nenhum)"
    echo "# svgs"; ls "$ICONS_DIR" | grep -i -- "$2" || echo "(nenhum)"
    ;;
  *) sed -n '2,8p' "$0"; exit 2 ;;
esac
