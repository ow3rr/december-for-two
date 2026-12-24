import { cpSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'

// docs is the generated GitHub Pages directory. Retire only old generated chunks.
cpSync('dist', 'docs', {recursive:true})
const active = new Set(readdirSync('dist/assets'))
for(const name of readdirSync('docs/assets')){
  if(!active.has(name) && /-[\w-]{8}\.(css|js|woff2)$/.test(name))unlinkSync(join('docs/assets',name))
}
writeFileSync('docs/.nojekyll','')