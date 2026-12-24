import { readdirSync,readFileSync,writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const files=readdirSync('dist',{recursive:true,withFileTypes:true}).filter(f=>f.isFile()&&f.name!=='sw.js').map(f=>(f.parentPath+'/'+f.name).replaceAll('\\','/').replace(/^dist\//,'')).sort()
const digest=createHash('sha256')
for(const f of files)digest.update(f).update(readFileSync('dist/'+f))
const core=files.filter(f=>!f.startsWith('photos/')||f.endsWith('-sm.webp')||['letter','isaac','ice','street','bridge','fin','world'].some(x=>f===('photos/'+x+'.webp')))
const source=readFileSync('tools/service-worker.js','utf8')
writeFileSync('dist/sw.js',source.replace('__REV__',digest.digest('hex').slice(0,14)).replace("['__FILES__']",JSON.stringify(core)))