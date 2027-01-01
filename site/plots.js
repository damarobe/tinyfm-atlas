const [all,D,T,P,G]=DATA, cited=all.filter(x=>x.count), by=Object.fromEntries(all.map(x=>[x.id,x])), keys=Object.keys(D), uniq=a=>[...new Set(a)], group=g=>keys.filter(a=>D[a].g==g), colors=['#067c79','#4878b8','#d97839','#835cb0','#bf4e62','#639547','#338eb1','#947749','#495d81','#217353'], C=i=>colors[i%10], E=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'), cut=(s,n=21)=>s.length>n?s.slice(0,n-1)+'…':s, route=a=>by[a]?'#study/'+a:D[a]?'#term/'+encodeURIComponent(a):a.startsWith('#')?a:'', short=a=>by[a]?by[a].author.split(/,| and /)[0]+' '+by[a].year:a
const names=('Overview|Publication timeline|Keyword co-occurrence|Thematic evolution|Citation & co-citation network|Hierarchical taxonomy|Sunburst taxonomy|Method–application matrix|Chord diagram|Icicle chart|Treemap|Nested circle packing|Morphological matrix|Faceted classification cube|Bipartite network|Concept lattice|Reference architecture|Inference workflow|Architecture dependencies|Grouped bar chart|Box plot|Violin plot|Forest plot|Radar chart|Parallel coordinates|Critical difference|Performance profile|Dolan–Moré profile|Pareto frontier|Bubble scatterplot|Rank heatmap|Raincloud plot|Uncertainty intervals|Risk of bias · traffic lights|Evidence gap map|Study quality assessment|Evidence certainty matrix|Research maturity map|Reproducibility coverage|Missing evidence|Validation coverage|Research gap landscape|Evidence to claim|Contradiction matrix|Study overlap|Technology evolution|Research roadmap|Theme river|Technology readiness|Innovation diffusion|Emerging topics|Research opportunities|Temporal knowledge graph|Heterogeneous knowledge graph|Multilayer network|Semantic embedding|Multistage Sankey|Research knowledge graph|Interactive taxonomy|Evidence matrix|Comparative performance|Semantic literature map|Timeline explorer|Architecture explorer|Research gap explorer|Provenance graph|Bibliometric dashboard').split('|')
const families=['Literature','Classification','Systems','Retrieval benchmark','Evidence','Evolution','Knowledge graphs','Explorers'],family=n=>families[[4,15,18,32,44,51,57,66].findIndex(x=>n<=x)]
const methods='Quantization Distillation Pruning Adaptation Caching Speculation RAG Offloading'.split(' '),tasks=group('Task').slice(0,8),prob=['Memory','Quality','Speed','Power','Trust','Connectivity'],val=group('Validation'),eng=['Word title','Char title','Full text*','Tags'],B=cited.filter(x=>x.scores),rng=d3.range,mean=d3.mean,sd=d3.deviation,sum=d3.sum
eng[2]='Title + abstract'
function draw(n,A=cited,focus=''){
let h=490,z='',note='',W=1000
const add=s=>z+=s,txt=(x,y,s,size=14,anchor='middle',fill='#243f54',more='')=>add(`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" ${more}>${E(s)}</text>`),path=(d,f='none',s='none',w=1,o=1)=>add(`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${o}"/>`),line=(x,y,u,v,s='#cedce1',w=1,o=1)=>path(`M${x},${y}L${u},${v}`,'none',s,w,o),rect=(x,y,w,b,f,r=4)=>add(`<rect x="${x}" y="${y}" width="${w}" height="${b}" rx="${r}" fill="${f}"/>`),dot=(x,y,r,f,o=1)=>add(`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`),mark=(a,title,fn)=>{let l=route(a);add(l?`<a href="${E(l)}">`:'<g>');add('<title>'+E(title)+'</title>');fn();add(l?'</a>':'</g>')},label=(x,y,a,w=152,i=0)=>mark(a,by[a]?.title||a,()=>{rect(x-w/2,y-14,w,28,C(i));txt(x,y+5,cut(short(a),Math.floor(w/7.6)),13,'middle','white')}),has=(x,a)=>x.tags.includes(a)||a===x.id,count=(...a)=>A.filter(x=>a.every(t=>has(x,t))).length,top=(ar,k=8)=>ar.slice().sort((a,b)=>count(b)-count(a)).filter(a=>count(a)).slice(0,k),years=rng(d3.min(A,x=>x.year),d3.max(A,x=>x.year)+1),Y=years.at(-1),pts=A.slice(0,16).map(x=>x.id),legend=ar=>ar.forEach((a,i)=>{dot(24+i*960/ar.length,21,6,C(i));txt(36+i*960/ar.length,26,a,13,'start')}),scale=(domain,range)=>d3.scaleLinear().domain(domain).range(range)
function matrix(rows,cols,f,mode=''){
let w=778/cols.length,b=32;h=166+b*rows.length
let m=d3.max(rows,r=>d3.max(cols,c=>+f(r,c)))||1
cols.forEach((a,i)=>{let x=202+w*i+w/2;mark(a,a,()=>txt(x,111,cut(short(a),15),12,'start','#294459',`transform="rotate(-42 ${x} 111)"`))})
rows.forEach((a,i)=>{let y=124+i*b;mark(a,a,()=>txt(192,y+21,cut(short(a),24),14,'end'));cols.forEach((c,j)=>{let v=f(a,c),x=202+w*j,k=+v/m,fill=k?d3.interpolateRgb('#daf2ed','#076965')(k):'#edf1f4'
mark(by[a]?a:c,a+' × '+c+' · '+v,()=>{if(mode=='bubble')dot(x+w/2,y+15,2+12*Math.sqrt(k),k?C(j):'#ccc');else if(mode=='light'){dot(x+w/2,y+15,11,v=='?'?'#ced6de':v?'#42b19b':'#fcb75b');txt(x+w/2,y+20,v=='?'?'?':v?'✓':'–')}else{rect(x,y,w-3,29,typeof v=='string'&&!+v?('#'+(v.includes('↓')?'f9dac9':v.includes('↑')?'bde5dd':'edf1f4')):fill);txt(x+w/2,y+20,v,13,'middle',k>.56?'white':'#1f4155')}})})})}
function columns(cols,relation,flow=false){
h=92+Math.max(...cols.map(a=>a.length))*48
let pos=(i,j)=>[105+i*790/(cols.length-1),60+(j+.5)*(h-80)/cols[i].length]
cols.forEach((ar,i)=>{if(i)ar.forEach((a,j)=>cols[i-1].forEach((b,k)=>{let w=relation(b,a,i);if(!w)return;let [x,y]=pos(i-1,k),[u,v]=pos(i,j),m=(x+u)/2;mark(b,b+' → '+a+' · '+w,()=>path(`M${x+76},${y} C${m},${y} ${m},${v} ${u-76},${v}`,'none',C(k),flow?Math.min(25,w*2):Math.min(6,Math.sqrt(w)*1.6),.42))}))})
cols.forEach((ar,i)=>ar.forEach((a,j)=>label(...pos(i,j),a,164,i)))}
function scatter(data,xl,yl,quad=false){
let X=scale(d3.extent(data,d=>d[1]),[112,898]),L=scale(d3.extent(data,d=>d[2]),[394,68]);if(quad){rect(505,36,450,194,'#e1f4ec');line(505,36,505,422,C(0));line(60,230,950,230,C(0))}
for(let [s,v] of [[X,0],[L,1]])s.ticks(6).forEach(t=>{if(v){line(66,s(t),950,s(t));txt(55,s(t)+5,+t.toFixed(3),12,'end')}else{line(s(t),42,s(t),422);txt(s(t),444,+t.toFixed(3),12)}})
txt(500,477,xl);txt(68,20,yl,14,'start')
if(n==28){let front=data.filter(a=>!data.some(b=>b[1]<=a[1]&&b[2]>=a[2]&&(b[1]<a[1]||b[2]>a[2]))).sort((a,b)=>a[1]-b[1]);path(d3.line()(front.map(a=>[X(a[1]),L(a[2])])),'none',C(2),3)}
let taken=[];data.forEach(([a,x,y,r,i],j)=>{let u=X(x),v=L(y);mark(a,a+' · '+x+', '+y,()=>{dot(u,v,r,C(i),.72);if(!taken.some(([b,c])=>Math.abs(u-b)<133&&Math.abs(v-c)<26)&&taken.length<18){taken.push([u,v]);txt(u,v-r-5,cut(short(a),19),13)}})})}
const themes=top(methods,6),tax=['Problem','Task','Method','Architecture','Model'].map(g=>({name:g,children:top(group(g),6).map(a=>({name:a,value:count(a)}))})).filter(x=>x.children.length)
if([1,47,49,62].includes(n)){
let ar=n==1||n==62?['Methods','Other topics','Background']:themes,rows=years.map(y=>ar.map((a,i)=>A.filter(x=>(n==49?x.year<=y:x.year==y)&&(ar===themes?has(x,a):(x.tags.some(t=>methods.includes(t))?0:x.tags.some(t=>[...tasks,...prob].includes(t))?1:2)==i)).length))
legend(ar);let layers=d3.stack().keys(rng(ar.length)).offset(n==47?d3.stackOffsetSilhouette:d3.stackOffsetNone)(rows),X=scale(d3.extent(years),[60,951]),L=scale([d3.min(layers.flat(),d=>d[0]),n==49?d3.max(rows.flat()):d3.max(layers.flat(),d=>d[1])],[430,57])
L.ticks(6).forEach(t=>{line(50,L(t),965,L(t));txt(42,L(t)+4,t,12,'end')})
layers.forEach((d,i)=>{if(n==49)path(d3.line().x((a,j)=>X(years[j])).y((a,j)=>L(rows[j][i]))(d),'none',C(i),3);else if(n!=62)path(d3.area().x((a,j)=>X(years[j])).y0(a=>L(a[0])).y1(a=>L(a[1]))(d),C(i),'none',1,.9)})
years.forEach((y,j)=>{let x=X(y);mark('#studies/'+y,rows[j].join(' / '),()=>{txt(x,458,y,12);if(n==62)layers.forEach((d,i)=>rect(x-18,L(d[j][1]),36,L(d[j][0])-L(d[j][1]),C(i),1));else dot(x,430,4,'#14344a')})})
note=ar===themes?'Counts of method mentions by publication year. '+(n==49?'Cumulative publications proxy visibility, not adoption.':'Centered layers show overlapping assignments.'):'Publication counts by year. Each record goes first to a listed method, then to a task or constraint, otherwise to background. Select a year to browse.'}
else if([5,6,9,10,11,58].includes(n)){
let root=d3.hierarchy({name:'Atlas',children:tax}).sum(x=>x.value||0).sort((a,b)=>b.value-a.value);h=610
note='Area or node size reflects matching records per term. The six most frequent terms per branch are shown. A record can contribute to multiple branches.'
if(n==5||n==58){h=root.leaves().length*32+55;d3.tree().size([h-12,656])(root);root.links().forEach(l=>path(d3.linkHorizontal().x(d=>d.y+100).y(d=>d.x)(l),'none','#95b6c4',2));root.each(d=>label(100+d.y,d.x,d.data.name,d.depth==2?215:160,d.depth))}
else{
if(n==6)d3.partition().size([Math.PI*2,282])(root)
if(n==9)d3.partition().size([h,990]).padding(2)(root)
if(n==10)d3.treemap().size([990,h]).padding(4).paddingTop(23)(root)
if(n==11)d3.pack().size([995,h]).padding(8)(root)
root.descendants().slice(1).forEach(d=>{let a=d.data.name,f=C(root.children.indexOf(d.depth==1?d:d.parent)),x,y,w
mark(a,a+' · '+d.value,()=>{if(n==6){let arc=d3.arc().startAngle(d.x0).endAngle(d.x1).innerRadius(d.y0-32).outerRadius(d.y1-34).padAngle(.008);add('<g transform="translate(500 300)">');path(arc(),f,d.depth==1?'white':'none',1,d.depth==1?1:.75);[x,y]=arc.centroid();w=(d.x1-d.x0)*d.y0;if(w>44)txt(x,y,cut(a,Math.min(13,Math.floor(w/7))),12,'middle','white');add('</g>')}
else if(n==11){dot(d.x,d.y,d.r,f,d.depth==1?.14:.94);if(d.r>17)txt(d.x,d.y+4,cut(a,Math.floor(d.r/3.5)),12,'middle','white')}
else{[x,y,w]=n==9?[d.y0,d.x0,d.y1-d.y0]:[d.x0,d.y0,d.x1-d.x0];let b=n==9?d.x1-d.x0:d.y1-d.y0;rect(x,y,w,b,f,2);if(b>14&&w>30)txt(x+7,y+(n==10&&d.depth==1?16:b/2+4),cut(a+' · '+d.value,Math.floor((w-10)/7)),13,'start','white')}})})
if(n==6||n==11)root.children.forEach((d,i)=>{dot(24,60+i*30,6,C(i));txt(38,65+i*30,d.data.name,14,'start')})}}
else if(n==8){
let ar=themes.concat(tasks.slice(0,5)),m=ar.map((a,i)=>ar.map((b,j)=>(i<themes.length)!=(j<themes.length)?count(a,b):0)),ch=d3.chord().padAngle(.055)(m)
h=600;add('<g transform="translate(500 300)">');ch.forEach(d=>mark(ar[d.source.index],ar[d.source.index]+' × '+ar[d.target.index]+' · '+d.source.value,()=>path(d3.ribbon().radius(218)(d),C(d.source.index),'none',1,.44)));ch.groups.forEach(d=>{let a=(d.startAngle+d.endAngle)/2;mark(ar[d.index],ar[d.index],()=>{path(d3.arc().innerRadius(220).outerRadius(234)(d),C(d.index));txt(Math.sin(a)*248,-Math.cos(a)*248,ar[d.index],13,a>Math.PI?'end':'start')})});add('</g>');note='Ribbon width counts records matching both a method and a task.'}

else if(n==2||n==4||n==57){
let ar=n==2?[...themes,...tasks,...prob]:n==4?A.map(x=>x.id):[...themes,...A.slice(0,23).map(x=>x.id),...prob]
let nodes=ar.map((a,i)=>({a,i,r:4+Math.sqrt(by[a]?.count||count(a))*1.55})),edges=[]
nodes.forEach((s,i)=>nodes.slice(i+1).forEach(t=>{let w=by[s.a]&&by[t.a]?G.filter(g=>g.includes(s.a)&&g.includes(t.a)).length:count(s.a,t.a);if(w>=(n==2?3:1))edges.push({source:s,target:t,w})}))
h=640;let sim=d3.forceSimulation(nodes).force('link',d3.forceLink(edges).distance(74).strength(e=>Math.min(.5,e.w*.035))).force('charge',d3.forceManyBody().strength(-420)).force('center',d3.forceCenter(500,320)).force('collide',d3.forceCollide(d=>d.r+14)).stop();sim.tick(240)
for(let p of ['x','y']){let s=scale(d3.extent(nodes,d=>d[p]),p=='x'?[90,910]:[55,590]);nodes.forEach(d=>d[p]=s(d[p]))}
for(let iter=0;iter<100;iter++)nodes.forEach((a,i)=>nodes.slice(i+1).forEach(b=>{let dx=b.x-a.x,dy=b.y-a.y,m=Math.hypot(dx,dy)||1,w=(a.r+b.r+19-m)/2;if(w>0)for(let [k,u,v] of [['x',dx,910],['y',dy,594]]){a[k]=Math.max(58,Math.min(v,a[k]-w*u/m));b[k]=Math.max(58,Math.min(v,b[k]+w*u/m))}}))
edges.forEach(e=>line(e.source.x,e.source.y,e.target.x,e.target.y,'#6598ab',Math.sqrt(e.w),.38))
let used=[];nodes.forEach(({a,x,y,i,r})=>mark(a,by[a]?.title||a,()=>{dot(x,y,r,by[a]?C(1):methods.includes(a)?C(0):C(2));if(!nodes.some(b=>b.a!=a&&Math.abs(b.x-x)<60+b.r&&Math.abs(b.y-y+r+10)<b.r+6)&&!used.some(([u,v])=>Math.abs(u-x)<132&&Math.abs(v-y)<34)){used.push([x,y]);txt(x,y-r-4,cut(short(a),18),13)}}))
note=n==4?'All selected records. Size encodes manuscript citation frequency. Links count shared citation groups, not direct paper-to-paper citations. Isolates have no shared group.':n==2?'Controlled keywords from titles and available abstracts. Edges require at least three shared records.':'Blue papers (up to 23 by citation frequency), green methods and orange constraints. Paper links show co-citations, term links show metadata overlap.'}
else if(n==3||n==56){
let paths=[]
A.forEach(x=>{let ar=n==3?[['Through 2023','2024–25','2026 onward'][x.year<2024?0:x.year<=2025?1:2],themes.find(t=>has(x,t)),tasks.find(t=>has(x,t))]:[prob.find(t=>has(x,t)),themes.find(t=>has(x,t)),tasks.find(t=>has(x,t))];if(ar.every(Boolean))paths.push(ar)})
let cols=[0,1,2].map(i=>uniq(paths.map(p=>p[i])).sort());if(n==3)cols[0].sort((a,b)=>['Through 2023','2024–25','2026 onward'].indexOf(a)-['Through 2023','2024–25','2026 onward'].indexOf(b));let unit=350/(paths.length||1),offset={}
h=570;cols.forEach((ar,i)=>{let y=60;txt(105+i*395,24,[n==3?'Period':'Constraint','Method','Task'][i]);ar.forEach(a=>{let v=paths.filter(p=>p[i]==a).length;offset[a]=[y,y];rect(98+i*395,y,14,unit*v,C(ar.indexOf(a)));y+=unit*v+20})})
for(let i=0;i<2;i++)cols[i].forEach((a,j)=>cols[i+1].forEach(b=>{let w=unit*paths.filter(p=>p[i]==a&&p[i+1]==b).length;if(!w)return;let y=offset[a][0]+w/2,v=offset[b][1]+w/2,x=112+i*395;mark(a,a+' → '+b+' · '+Math.round(w/unit),()=>path(`M${x},${y}C${x+190},${y} ${x+190},${v} ${x+381},${v}`,'none',C(j),w,.4));offset[a][0]+=w;offset[b][1]+=w}))
cols.forEach((ar,i)=>{let y=60;ar.forEach(a=>{let v=paths.filter(p=>p[i]==a).length;label(105+i*395,y+unit*v/2,a,140,i);y+=unit*v+20})})
note=paths.length+' records with complete paths. One path per paper using the first matching displayed category per stage. Flows show composition, not longitudinal transitions.'}
else if(n==13){h=600;prob.slice(0,4).forEach((p,k)=>{let x=40+k%2*495,y=48+Math.floor(k/2)*292;txt(x,y-20,p,17,'start');themes.forEach((a,i)=>tasks.slice(0,5).forEach((b,j)=>{let u=x+150+i*46-j*24,v=y+20+j*29+i*10,w=count(a,b,p);if(!i)txt(u-15,v+4,b,11,'end');if(!j)txt(u,v-12,cut(a,6),10);mark(a,[p,a,b,w].join(' · '),()=>{path(`M${u-21},${v-4}l44,9 -22,26 -43,-10Z`,'#e1ecef','white');dot(u,v+11,Math.sqrt(w)*2,C(k),.82)})}))});note='Four slices of the problem × method × task cube. Dot area counts joint matches.'}
else if(n==15){
let ar=themes.slice(0,4),sets=[]
for(let i=0;i<2**ar.length;i++){let s=ar.filter((a,j)=>i>>j&1),xs=A.filter(x=>s.every(a=>has(x,a))),intent=ar.filter(a=>xs.every(x=>has(x,a)));if(intent.length==s.length)sets.push({s,v:xs.length})}
h=550;sets.forEach(t=>{let ar=sets.filter(u=>u.s.length==t.s.length);t.x=(ar.indexOf(t)+.5)*990/ar.length;t.y=45+t.s.length*110})
const sub=(a,b)=>a.s.length<b.s.length&&a.s.every(s=>b.s.includes(s))
sets.forEach(a=>sets.filter(b=>sub(a,b)&&!sets.some(c=>sub(a,c)&&sub(c,b))).forEach(b=>line(a.x,a.y,b.x,b.y,'#76a3b0',2)))
sets.forEach(({s,v,x,y})=>{rect(x-74,y-21,148,42,C(s.length));txt(x,y-3,s.map(a=>a.slice(0,4)).join(' + ')||'All',11,'middle','white');txt(x,y+13,v+' records',12,'middle','white')});note='Formal concepts from '+ar.join(', ')+'. Each node gives a closed term set and its supporting record count. Edges show immediate inclusion.'}
else if([14,42,52,53,54,65].includes(n)){
let ar=A.slice(0,11),ids=ar.map(x=>x.id),subs=uniq(P.filter(p=>p.refs.some(a=>ids.includes(a))).map(p=>p.s)),sec=(a,b)=>P.filter(p=>p.s==a&&p.refs.includes(b)).length
if(n==14)columns([themes,ids],(a,b)=>count(a,b))
if(n==52)columns([uniq(ar.map(x=>''+x.year)).sort(),ids,themes],(a,b,i)=>i==1?+a==by[b].year:count(a,b))
if(n==53)columns([tasks,ids,prob],(a,b)=>count(a,b))
if(n==54)columns([subs,ids,themes,prob],(a,b,i)=>i==1?sec(a,b):count(a,b))
if(n==42||n==65){let pp=P.filter(p=>p.refs.length&&p.text.length>110&&p.refs.some(k=>ids.includes(k))).sort((a,b)=>ids.indexOf(b.refs.find(k=>ids.includes(k)))-ids.indexOf(a.refs.find(k=>ids.includes(k))));let lines=uniq(ids.map(k=>pp.find(p=>p.refs.includes(k))).filter(Boolean)).slice(0,9),refs=uniq(lines.flatMap(p=>p.refs)).slice(0,15);let chain=[refs,lines.map(p=>'#line/'+p.n),uniq(lines.map(p=>p.s))]
if(n==65)chain.unshift(uniq(refs.map(a=>String(by[a].year))).sort())
columns(chain,(a,b,i)=>n==65&&i==1?+a==by[b].year:by[a]?lines.find(p=>'#line/'+p.n==b).refs.includes(a):lines.find(p=>'#line/'+p.n==a).s==b)
note='Select a line number to read the exact survey context. Connections trace attributions from references to passages and sections.'}
else note='Up to 11 most cited records in the selection. Links encode publication year, manuscript section citation or joint metadata tags.'}
else if([16,17,18,46,63].includes(n)){
let cols=n==46?[['Model size','Energy','Privacy and offline availability'],['Quantization-aware pretraining','Energy-aware pretraining','Federated adaptation'],['Device tests','Sustained tests','Uncertainty']]:n==17?[['Token','Retrieval'],['Prefill','KV cache'],['Decoding','Speculative decoding'],['Streaming generation','Control']]:n==18?[['Attention mechanism','Feed-forward layers','Embedding layer'],['KV cache','Runtime operators','Runtime memory'],['Latency','Energy','Thermal stability']]:[['Speech','Vision','Dialogue','Retrieval'],['Compact encoder–decoder model','Compact decoder-only transformer','Modular TFM system'],['KV cache','Quantization','Local RAG','Adaptive computation'],['Smartphone','Embedded board','Vehicle','Robot/drone']]
let heads=n==46?['Constraint','Research direction','Check']:n==17?['Input','Prepare','Generate','Output']:n==18?['Component','Dependency','Resource']:['Input','Architecture','Mechanism','Target']
h=428;cols.forEach((ar,i)=>{let x=125+i*750/(cols.length-1);txt(x,36,heads[i],17);if(i)txt(x-375/(cols.length-1),40,'→',25);rect(x-111,62,222,352,'#edf3f5');ar.forEach((a,j)=>{let y=100+(j+.5)*274/ar.length;mark(a,a,()=>{rect(x-103,y-28,206,56,C(i));let words=a.split(' '),k=words.length>1&&a.length>24?Math.ceil(words.length/2):words.length;txt(x,y+(k<words.length?-3:5),words.slice(0,k).join(' '),13,'middle','white');txt(x,y+15,words.slice(k).join(' '),13,'middle','white')})})})
if(n==18||n==46)for(let i=0;i<2;i++)for(let j of [0,1,2]){let x=125+i*375,y=100+(j+.5)*274/3;line(x+104,y,x+263,y,C(i),2);txt(x+265,y+6,'›',24)}
note='Conceptual synthesis of survey tables. Read left to right. Select a component for its definition, source context and linked studies.'}
else if(n>=19&&n<=32){
const scores=eng.map((a,i)=>B.map(x=>x.scores[i]).sort(d3.ascending)),rank=(v,i)=>1+v.filter(x=>x>v[i]).length+(v.filter(x=>x==v[i]).length-1)/2,ranks=B.map(x=>eng.map((_,i)=>rank(x.scores,i))),avg=eng.map((a,i)=>mean(ranks,r=>r[i])),fmt=x=>x.toFixed(3)
note='Atlas retrieval experiment · '+B.length+' queries. Average precision (AP) measures recovery of co-cited papers. Scores describe search strategies only. '
let X=scale([0,1],[190,930])
function axis(s=X){s.ticks(8).forEach(t=>{line(s(t),52,s(t),422);txt(s(t),449,+t.toFixed(3))})}
if(n==19){legend(eng);axis();[1,3,5,10].forEach((k,j)=>{let y=62+j*92;txt(160,y+38,'AP ≥ '+k/10,15,'end');scores.forEach((s,i)=>{let v=s.filter(t=>t>=k/10).length/s.length;rect(190,y+i*19,X(v)-190,16,C(i));txt(X(v)+6,y+i*19+13,fmt(v),12,'start')})});note+='Share of queries reaching each AP threshold.'}
if([20,21,31].includes(n)){axis();scores.forEach((s,i)=>{let y=99+i*91,q=p=>d3.quantile(s,p);txt(158,y+4,eng[i],15,'end')
if(n!=20){let ar=rng(101).map(j=>[X(j/100),mean(s,v=>Math.exp(-.5*((v-j/100)/.035)**2))]),m=d3.max(ar,a=>a[1]);path(d3.area().x(d=>d[0]).y0(d=>y-d[1]/m*34).y1(d=>n==21?y+d[1]/m*34:y)(ar),C(i),'none',1,.65)}
if(n!=21){line(X(q(0)),y,X(q(1)),y,C(i),2);rect(X(q(.25)),y-8,X(q(.75))-X(q(.25)),16,C(i));line(X(q(.5)),y-12,X(q(.5)),y+12,'#132f43',3)}
if(n==31)s.forEach((v,j)=>dot(X(v),y+14+j%6*3,2,C(i),.65))});note+='Boxes show quartiles and full range. Density uses a Gaussian kernel (bandwidth 0.035), scaled to each peak.'}
if([22,32].includes(n)){let ar=scores.map((s,i)=>B.map(x=>x.scores[i]-(n==22?x.scores[0]:0))),m=ar.map(a=>mean(a)),ci=ar.map(a=>1.96*sd(a)/Math.sqrt(a.length));X=scale([Math.min(0,...m.map((v,i)=>v-ci[i]))-.01,d3.max(m,(v,i)=>v+ci[i])+.01],[190,830]);axis();line(X(0),52,X(0),422,C(2),2);eng.forEach((a,i)=>{let y=94+i*94;txt(160,y+5,a,15,'end');line(X(m[i]-ci[i]),y,X(m[i]+ci[i]),y,C(i),4);rect(X(m[i])-7,y-7,14,14,C(i));txt(850,y+5,fmt(m[i])+' ± '+fmt(ci[i]),14,'start')});note+=(n==22?'Paired AP difference from word titles. ':'Mean AP. ')+'Approximate ±1.96 SE. Queries share documents, so these intervals are descriptive.'}
if(n==23){legend(eng);let labels=['Mean','Median','Upper quartile','Maximum','AP ≥ 0.2','AP ≥ 0.5'],pt=(v,i)=>[500+Math.sin(i*Math.PI/3)*v*177,253-Math.cos(i*Math.PI/3)*v*177],poly=vs=>d3.line()(vs.map(pt))+'Z';[.25,.5,.75,1].forEach(v=>path(poly(labels.map(()=>v)),'none','#bfd1dd'));labels.forEach((a,i)=>txt(...pt(1.16,i),a));scores.forEach((s,i)=>path(poly([mean(s),d3.median(s),d3.quantile(s,.75),d3.max(s),... [.2,.5].map(k=>s.filter(v=>v>=k).length/s.length)]),C(i),C(i),3,.52));note+='All axes run from 0 to 1. Threshold axes show proportions.'}
if(n==24){eng.forEach((a,i)=>{line(115+i*250,45,115+i*250,428);txt(115+i*250,28,a)});[0,.25,.5,.75,1].forEach(t=>txt(65,433-383*t,t));B.forEach(x=>mark(x.id,x.title,()=>path(d3.line()(x.scores.map((v,i)=>[115+250*i,428-v*383])),'none',C(x.scores.indexOf(d3.max(x.scores))),2,.38)));note+='One line per query, colored by its highest-scoring strategy.'}
if(n==25){let R=scale([1,4],[100,900]),cd=2.569*Math.sqrt(20/(6*B.length));line(100,120,900,120);[1,2,3,4].forEach(i=>txt(R(i),109,i));line(100,47,R(1+cd),47,C(2),5);txt(100,32,'CD ≈ '+fmt(cd),16,'start');avg.forEach((v,i)=>{let y=205+i*65;line(R(v),120,R(v),y,C(i),2);line(R(v),y,750,y,C(i),2);dot(R(v),120,6,C(i));txt(765,y+5,eng[i]+' · '+fmt(v),15,'start')});note+='Mean ranks with midranks for ties. Nemenyi reference distance at 5% for four strategies. Shared queries violate independence, so no significance claim is made.'}
if(n==26||n==27){legend(eng);let R=scale(n==26?[0,1]:[1,2],[90,942]);axis(R);[0,.25,.5,.75,1].forEach(t=>{txt(58,425-t*360,t);line(85,420-t*360,945,420-t*360)});eng.forEach((a,i)=>{let vals=B.map(x=>n==26?x.scores[i]:(2-x.scores[i])/(2-d3.max(x.scores)));let xx=uniq(R.domain().concat(vals)).sort(d3.ascending);path(d3.line().curve(n==26?d3.curveStepBefore:d3.curveStepAfter)(xx.map(t=>[R(t),420-360*vals.filter(y=>n==26?y>=t:y<=t).length/B.length])),'none',C(i),3)});note+=n==26?'Fraction reaching AP ≥ x.':'Fraction within factor τ of best positive loss (2 − AP). Smaller ratios are better.'}
if(n==28) {scatter(eng.map((a,i)=>[a,sd(scores[i]),mean(scores[i]),10,i]),'AP standard deviation ↓','Mean AP ↑');note+='Orange connects nondominated strategies.'}
if(n==29){scatter(B.map(x=>[x.id,x.co.length,mean(x.scores),3+Math.sqrt(x.count)*1.6,0]),'Co-cited neighbors','Mean AP across strategies');note+='Radius increases with citation count.'}
if(n==30){matrix(B.map(x=>x.id),eng,(a,b)=>ranks[B.indexOf(by[a])][eng.indexOf(b)]);note+='Rank 1 is best. Ties use midranks.'}
}

else if([37,48,50,51,55,61].includes(n)){
if(n==55||n==61){scatter(A.map(x=>[x.id,...x.xy,4+Math.sqrt(x.count),n==55?Math.max(0,themes.findIndex(a=>has(x,a))):x.year%10]),'Latent dimension 2','Latent dimension 3');note='TF–IDF projection of titles and available abstracts by truncated SVD. Radius increases with citation count. Color groups '+(n==55?'first matching method (unmatched shares the first color).':'publication years modulo ten.')+' Nearby labels may hide points. Select a dot to inspect its nearest texts.'}
else {let ar=top([...methods,...tasks],16);scatter(ar.map((a,i)=>{let r=A.filter(x=>has(x,a)),ratio=t=>count(a,t)/r.length,late=r.filter(x=>x.year==Y).length;return [a,...(n==50?[r.length,late/r.length]:n==51?[r.length,1-ratio('Device tests')]:n==48?[ratio('Device tests'),ratio('Sustained tests')]:[uniq(r.map(x=>x.year)).length,ratio('Dataset')]),5+Math.sqrt(r.length)*2,i]}),n==48?'Hardware mentions / records':n==37?'Distinct publication years':'Records',n==50?'Share in '+Y:n==51?'Share without named hardware signal':n==48?'Thermal or sustained-operation signal share':'Dataset or benchmark mention share',true)
note='Exploratory proxies for research coverage. Midpoints divide the observed ranges. Neither maturity nor formal TRL scores are available.'}}
else if(n==45||n==38||n==66){
let ar=n==38?val:n==66?top(methods.concat(tasks),10):top([...methods,...group('Architecture'),...group('Technology')],17)
if(n==45){matrix(ar,years.map(String),(a,y)=>A.filter(x=>has(x,a)&&x.year==y).length);note='Metadata matches per year. First appearance in this corpus does not establish invention priority.'}
else{h=65+ar.length*42;ar.forEach((a,i)=>{let y=27+i*42,v=count(a);mark(a,a,()=>{txt(185,y+18,a,15,'end');rect(205,y,700,25,'#eaf0f3');rect(205,y,700*v/A.length,25,C(i));txt(918,y+18,v+'/'+A.length,14,'start')})});note='Records matching each indicator in title or available abstract. Overlap is allowed.'}}
else if(n==43){
let rows=T[26].rows.slice(1),ar=rows.map(r=>r[0]),dir=a=>rows[ar.indexOf(a)].slice(1,5).map(v=>v.includes('↔')?0:v.includes('↑')?1:v.includes('↓')?-1:0)
matrix(ar,ar,(a,b)=>dir(a).filter((v,i)=>v*dir(b)[i]<0).length)
note='Opposing tendencies across accuracy, latency, energy and memory in survey table 27. These are design trade-offs. Study-level contradiction judgments require comparable experiments.'}
else if(n==60){
let rows=T[26].rows,ar=rows.slice(1).map(r=>r[0]);matrix(ar,rows[0].slice(1,5),(a,b)=>rows[1+ar.indexOf(a)][rows[0].indexOf(b)].split(' ')[0]);note='Survey table 27. Directional trade-offs as printed. Mixed arrows indicate competing tendencies. No contradictory study-level effect estimates were supplied.'}
else if(n==44){matrix(pts,pts,(a,b)=>Math.round(100*by[a].tags.filter(t=>has(by[b],t)).length/(uniq([...by[a].tags,...by[b].tags]).length||1)));note='Pairwise Jaccard overlap (%) of metadata tags for up to 16 most cited records. No participant overlap is implied.'}
else if(n==12){let ar=[prob,tasks,methods,group('Device')];['Constraint','Task','Method','Target'].forEach((a,i)=>{txt(128+247*i,25,a,16);ar[i].slice(0,9).forEach((b,j)=>label(128+247*i,65+j*46,b,214,i))});note='Choose one option per column to formulate a design question. Combinations require separate feasibility checks.'}
else if(n==33||n==35||n==39||n==59){
let ar=A.map(x=>x.id),cols=n==33?['Selection bias','Measurement','Reporting',...val.slice(0,3)]:n==59?[...prob,...val.slice(0,4)]:val
matrix(ar,cols,(a,b)=>!D[b]?'?':n==39?+!count(a,b):count(a,b),n==33?'light':'')
note=(n==33?'Grey ? = bias unassessed. Green = metadata signal. Amber = no signal. ':n==39?'1 = no signal. ':'1 = signal found. ')+'Indicators reflect title and available abstract text only. Absence cannot establish poor quality or missing experiments.'}
else if(n==36){matrix(methods,['Certainty','Records','Baseline','Dataset','Device tests'],(a,b)=>b=='Certainty'?'?':b=='Records'?count(a):count(a,b));note='Certainty is ungraded (?). Adjacent columns give metadata counts only.'}
else{let cols=n==40?val:n==41?prob:n==64?group('Device'):tasks;matrix(methods,cols,(a,b)=>count(a,b),n==34||n==41?'bubble':'');note='Joint title or abstract matches. Empty cells indicate corpus gaps under the coding rules. A mention does not demonstrate actual validation.'}
return {html:`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${E(names[n])}" viewBox="0 0 1000 ${h}">${z}</svg>`,note}}

