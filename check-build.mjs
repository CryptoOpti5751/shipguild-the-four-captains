// Run after npm.cmd run build. Optionally pass a loopback preview URL ending in /.
import { readdirSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const base = new URL('https://example.invalid/ShipGuild-World/')
const files = readdirSync('dist',{recursive:true,withFileTypes:true})
  .filter(f=>f.isFile()).map(f=>(''+f.parentPath+'/'+f.name).replaceAll('\\','/').replace(/^dist\//,''))
const preview = process.argv[2] && new URL(process.argv[2])
if (preview) assert(preview.hostname==='127.0.0.1' && preview.pathname.endsWith('/'))
for (const required of ['index.html','brand/OFL-Michroma.txt','phaser-license.txt']) assert(files.includes(required),required)
assert.equal(files.filter(f=>f.endsWith('.mp3')).length,26)
let size=0
for (const file of files) {
  assert(!/(?:-import|masters|ShipGuild_Production_Assets|node_modules|\.audit|\.git|\.env)/i.test(file),file)
  const bytes=readFileSync('dist/'+file)
  size+=bytes.length
  if (/\.(html|css)$/.test(file)) {
    for (const [,ref] of bytes.toString().matchAll(/(?:href=["']|src=["']|url\(["']?)([^"')\s>]+)/g)) {
      if(ref.startsWith('data:')) continue
      const target=new URL(ref,new URL(file,base))
      assert(target.href.startsWith(base.href)&&files.includes(target.href.slice(base.href.length)),ref)
    }
  }
  if (preview) {
    const response=await fetch(new URL(file,preview))
    assert(response.ok && bytes.equals(Buffer.from(await response.arrayBuffer())),file)
  }
}
console.log(files.length,'files,',size,'bytes. Static checks passed.',preview?'Preview matched all files.':'')
