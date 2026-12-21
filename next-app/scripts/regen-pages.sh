#!/bin/sh
# Re-creates the App Router page files from the old site's HTML (the old public/ folder is the reference).
cd "$(dirname "$0")/../../public" || exit 1
gen(){ f=$1; g=$2; r=$3; d="../next-app/src/app/($g)${r}"; mkdir -p "$d"; node ../next-app/scripts/html-to-app.mjs "$f" "$d/page.tsx" "$g" "${r:-/}"; }
gen index.html plain ""; gen create-plan.html plain /create-plan; gen review.html plain /review
for p in how-it-works plans programs why-us privacy terms refund contact data-request account; do gen $p.html inner /$p; done
for p in diabetes eat-better muscle-gain pcos thyroid weight-loss; do gen programs/$p.html inner /programs/$p; done
