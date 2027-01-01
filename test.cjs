const fs=require('fs'), assert=require('node:assert/strict'),d3=require('./site/d3.js')
const window={},location={hash:''},el={},document={querySelector:q=>el[q]??=( {value:'',selectedIndex:0}),querySelectorAll:()=>[],addEventListener(){}},scrollTo=()=>{},IntersectionObserver=class{}
const code=['data','plots','app'].map(f=>fs.readFileSync('site/'+f+'.js','utf8')).join('\n;\n')
eval(code+'\n;('+verify.toString()+')()')
function verify(){
assert.equal(all.length,146);assert.equal(cited.length,75);assert.equal(T.length,38);assert.equal(G.length,315)
assert.equal(keys.length,new Set(keys).size)
assert.ok(G.flat().every(k=>by[k]))
assert.equal(B.length,74)
for(let x of all){
 assert.ok(study(x).includes('<svg'),x.id)
 assert.ok(x.tags.every(t=>D[t]))
 assert.ok(x.co.every(a=>by[a].co.includes(x.id)))
 if(x.scores)assert.ok(x.scores.every(v=>v>=0&&v<=1))
}
let empty=keys.filter(t=>!term(t).match(/#study\/|#table\//))
assert.deepEqual(empty,[])
for(let n=1;n<=66;n++){
 figure(n)
 for(let A of [cited,all,cited.filter(x=>x.year>=2024),cited.filter(x=>x.year<=2025)]){
 let {html,note}=draw(n,A)
 assert.ok(html.length>400&&note.length>15,n+' empty')
 assert.ok(!/NaN|undefined|Infinity/.test(html),n+' invalid coordinate')
 if(process.env.RENDER&&A===cited)fs.writeFileSync('../'+n+'.svg',html.replace('<svg ','<svg style="font:14px sans-serif" width="1000" height="'+html.match(/1000 (\d+)"/)[1]+'" '))
 }}
console.log('Passed',keys.length,'terms, 146 study pages, 66 views × 4 scopes')
}
