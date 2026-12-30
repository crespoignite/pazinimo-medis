git config user.name "Ignite Media"
git config user.email "actions@github.com"
BASE=$(git rev-parse HEAD)
git checkout -b design-24-dec d3023a6
git fetch https://github.com/crespoignite/pazinimo-medis school-24dec
test "$(git rev-parse FETCH_HEAD)" = ba3aa5bae517492061b458b5d9dbb615780878bd
git merge --no-commit FETCH_HEAD || git status --short | grep -E '^(UU|AA|DU|UD|AU|UA)' || true
if git ls-files -u | grep -q thank-you; then git checkout --ours -- 'src/pages/[lang]/thank-you.astro'; git add 'src/pages/[lang]/thank-you.astro'; fi
if git ls-files -u | grep -q _redirects; then git checkout --theirs -- public/_redirects; git add public/_redirects; fi
test -z "$(git ls-files -u)"
# Old addresses of articles that exist here go to the article, not to the news list.
node -e '
  const fs=require("fs"),d="src/articles/news/",f="public/_redirects";
  const live=fs.readdirSync(d).filter(s=>{try{return !/^hidden: true/m.test(fs.readFileSync(d+s+"/lt.md","utf8"))}catch{return false}});
  const has=new Set(),out=fs.readFileSync(f,"utf8").split("\n").map(l=>{const [a,b]=l.split(" "),s=(a||"").replace(/^\/|\/$/g,"");if(!live.includes(s))return l;has.add(s);
    if(b==="/lt/about/news/"){console.log("RETARGET",s);return `/${s}/ /lt/about/news/${s}/ 301`}return l});
  const add=live.filter(s=>!has.has(s));console.log("ADDED",add.join(" "));
  out.splice(2,0,...add.map(s=>`/${s}/ /lt/about/news/${s}/ 301`));fs.writeFileSync(f,out.join("\n"))'
git add -A
git commit -m "24 December design with the Google, redirect, tracking and article work"
npm ci || npm install
npm run build
echo "PAGES $(find dist -name index.html | wc -l) NEWS $(ls dist/lt/about/news | wc -l) SITEMAP $(grep -c '<loc>' dist/sitemap.xml)"
echo "OLDSITE $(grep -rl 'wp-content' dist --include=*.html | wc -l) EMPTYPHOTO $(grep -rl 'class="ph ' dist --include=*.html | wc -l) G5 $(grep -rl 'girls-g5' dist src | wc -l)"
git checkout -- . && git status --short | head
git diff --stat FETCH_HEAD HEAD | tail -70
NEW=$(git commit-tree 'HEAD^{tree}' -p $BASE -p HEAD -m "Go back to the 24 December design, with the Google, redirect, tracking and article work")
git push origin $NEW:refs/heads/design-24-dec
