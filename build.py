import re,json,sys,pathlib,collections
from pathlib import Path
t,b=[Path(p).read_text() for p in sys.argv[1:3]]
t=re.sub('(?m)^ *%.*','',t)
def clean(s):
 for a,z in [(r"\'e","é"),(r"\'o","ó"),(r'\"u',"ü"),(r'\"a',"ä"),(r'\c{c}',"ç"),(r'{\L}',"Ł"),('łeq','≤')]:s=s.replace(a,z)
 for a,z in [('\\uparrow','↑'),('\\downarrow','↓'),('\\leftrightarrow','↔'),('\\mu','μ'),('\\%','%'),('\\&','&'),('\\_','_'),('--','–'),('~',' '),('\\times','×')]:s=s.replace(a,z)
 s=re.sub(r'\\citep\{(.*?)\}',r'[\1]',s)
 return ' '.join(re.sub(r'\\[a-zA-Z]+|[{}$]','',s).split())
T=[]
for cap,lab,body in re.findall(r'\\caption\{([^\n]+)\}\s*\\label\{tab:([\w]+)\}.*?\\toprule(.*?)\\bottomrule',t,re.S):
 rows=[[clean(c) for c in re.split(r'(?<!\\)&',r)] for r in body.replace('\\midrule','').split('\\\\') if r.strip()]
 print(len(T),lab,','.join(r[0] for r in rows[1:])[:230],set(map(len,rows)))
 T.append(dict(title=clean(cap),rows=rows))
S={}
for block in re.split(r'(?m)^@\w+\{',b)[1:]:
 k=block.split(',')[0]
 d={x.lower():clean(y) for x,y in re.findall(r'(?m)^\s*(\w+)\s*=\s*\{(.*)\},?\s*$',block)}
 S[k]=dict(id=k,title=d.get('title'),author=d.get('author'),year=int(d.get('year',0)),doi=d.get('doi',''),url=d.get('url',d.get('nourl','')),venue=d.get('journal',d.get('booktitle',d.get('publisher',''))),abstract=d.get('abstract',''))
 if not all(S[k][x] for x in ['title','author','year']):print(k,d.keys())
P=[];G=[];sec=sub=''
for n,line in enumerate(t.splitlines(),1):
 if line.startswith('\\section{'):sec=sub=clean(line)
 if line.startswith('\\subsection{'):sub=clean(line)
 groups=[list(dict.fromkeys(x.strip() for x in g.split(','))) for g in re.findall(r'\\citep\{([^}]+)',line)]
 if groups or (sec and len(line)>125 and line[0].isalpha()):
  P.append(dict(n=n,s=sec,u=sub,text=clean(line),refs=list(dict.fromkeys(sum(groups,[])))))
  G.extend(groups)
C=collections.Counter(sum(G,[]))
print(len(C),len(G),len(P),C.keys()-S.keys())
D={}
def add(a,g,desc='',pattern=''):
 D[a]=dict(g=g,d=desc,p=pattern or re.escape(a))
for i,g in [(4,'Problem'),(10,'Model'),(13,'Method'),(14,'Component'),(15,'Architecture'),(17,'Metric'),(19,'Method'),(20,'Architecture'),(21,'Inference'),(22,'Runtime'),(23,'Device'),(25,'Adaptation'),(32,'Training'),(33,'Inference'),(26,'Method')]:
 for r in T[i]['rows'][1:]:
  if r[0] not in D:add(r[0],g,' • '.join(x+' — '+y for x,y in zip(T[i]['rows'][0][1:],r[1:])))
for g,items in {
'Problem':r'Memory|memor|footprint|ram\b|cache;Quality|accur|quality|factual|reliab|perplex|hallucin;Speed|latenc|speed|throughput|accelerat|fast|real.time;Power|energy|power|joule|watt|thermal;Trust|privac|secur|safety|robust|attack;Connectivity|bandwidth|offline|communicat|wireless',
'Task':r'Generation|generat|decod|inference;Reasoning|reason|math|chain.of.thought;Translation|translat|interpretation;Dialogue|dialog|conversation|assistant|chatbot;Retrieval|retriev|rag\b|question.answer;Control|control|navigat|robot|action|automation;Speech|speech|voice|transcri|asr;Vision|vision|image|multimodal|visual;Classification|classif|detect|sentiment;Coding|code generat|code synthesis|programming;Summarization|summari',
'Method':r'Quantization|quantiz|quantis|low.bit|precision|int8|gptq|awq;Distillation|distill|teacher|student;Pruning|prun|spars;Adaptation|fine.tun|finetun|adapter|lora|adaptation;Caching|cache|caching|key.value;Speculation|speculat|draft.and.verify;RAG|retriev|rag\b;Offloading|offload|hybrid|collaborat|edge.cloud;Scheduling|schedul|orchestrat;Parallelism|parallel|pipelin;Early exit|early.exit|layer skipping|adaptive depth;Instruction tuning|instruction.tun',
'Architecture':'Transformer|transformer|bert;State space|state.space|mamba|recurrent;MoE|mixture.of.experts|moe;Attention|attention|mqa|gqa;Spiking networks|spiking|neuromorphic',
'Validation':'Device tests|raspberry|smartphone|jetson|snapdragon|android|iphone|pixel [0-9]|rtx [0-9];Baseline|baseline|compar|outperform;Dataset|dataset|benchmark|corpus;Code link|github|gitlab;Uncertainty|confidence interval|standard deviation|variance|p.value;Ablation|ablation;Repeat runs|runs|repetition|seeds;Sustained tests|sustained|throttl|thermal',
}.items():
 for item in items.split(';'):
  a,p=item.split('|',1);add(a,g,'',p)
for a,p in zip(['Knowledge distillation','Post-training quantization','Quantization-aware training','Low-rank adaptation','Grouped-query attention','Multi-query attention','Mixture-of-experts','Compact decoder-only transformer','Compact encoder–decoder model','State-space/recurrent alternatives','Structured pruning','Hybrid edge–cloud inference','Prompt/context compression','KV-cache compression'],['distill','ptq|post.training quant','qat|quantization.aware','lora|low.rank','gqa|grouped.query','mqa|multi.query','moe|mixture.of.experts','decoder.only','encoder.decoder','state.space|recurrent|mamba','structured prun','hybrid|edge.cloud','prompt compression|context compression','kv.cache compression']):D[a]['p']=p
for a in 'TensorFlow Lite|ONNX Runtime|llama.cpp|Core ML|Ollama|vLLM|PagedAttention|GPTQ|AWQ|QLoRA|LoRA|SmoothQuant|LLM.int8|FlashAttention|FlashAttention-2|Mamba|S4|Longformer|Switch Transformers|DistilBERT|TinyBERT|SparseGPT|Deep Compression|MLPerf Tiny|BERT|Llama|Gemma|Qwen|Phi|GPT-3|GQA|MQA|PTQ|QAT|DVFS|TinyML|TFM|SLM|LLM|KV cache|NPU|GPU|CPU|RAM|Prefill|Token|Decoding|Fine-tuning|Federated learning|Beam search|Greedy decoding|Top-k sampling|Top-p sampling|Temperature sampling|Autoregressive decoding|Weight quantization|Activation quantization|Unstructured pruning|Layer pruning|Head pruning|Context truncation|Cache eviction|Operator fusion|Dynamic batching|Prefix caching|Instruction following|Chain-of-thought|Reinforcement learning'.split('|'):
 add(a,'Term' if a in 'TFM SLM LLM CPU GPU NPU RAM DVFS TinyML Token'.split() else 'Technology','',re.escape(a).replace(r'\ ','[ –-]')+'s?')
for x in S.values():
 a=x['title'].split(':')[0].strip()
 if ':' in x['title'] and len(a)<24 and a not in ['POSTER','Poster','WiP','20.5 C-Transformer','“Small Device, Big Decision,”'] and len(a.split())<3 and a not in D:add(a,'System',x['title'])
for a in 'Edge-LLM|C-Transformer|MELT|SecAlign|NanoBERT|BayesKD|PIM|FastTTS|CALM|Pi-talk|SanicLLMPiAB|PELM|CIFLEX|PriME|SparKV|FASTNav|EdgeLearn|OfflineRealtimeTranslator|Adaptive Computation Time|Depth-Adaptive Transformer|Confident Adaptive Language Modeling'.split('|'):
 if a not in D:add(a,'System')
for a,d in dict(TFM='Tiny foundation model. A reusable model whose complete serving system fits a specific device and workload.',SLM='Small language model. Compactness alone does not establish on-device feasibility.',LLM='Large language model trained to model sequences of language tokens.',RAG='Retrieval-augmented generation supplies retrieved information to a generator at inference time.',PTQ='Post-training quantization converts a trained model to lower precision.',QAT='Quantization-aware training simulates limited precision during optimization.',GQA='Grouped-query attention shares key and value heads within groups of query heads.',MQA='Multi-query attention shares one set of keys and values across query heads.',DVFS='Dynamic voltage and frequency scaling trades execution speed against power draw.',RAM='Random-access memory holds the live working set.',NPU='Neural processing unit for accelerating supported neural operators.',GPU='Graphics processing unit for parallel computation.',CPU='Central processing unit for general-purpose execution.',TinyML='Machine learning on severely constrained hardware such as microcontrollers.',Token='One unit of the sequence processed by the model.',Prefill='Processing input tokens before incremental generation.',LoRA='Low-rank adaptation trains small update matrices alongside frozen weights.',QLoRA='Low-rank adaptation of a quantized base model.',Quantization='Represent weights or activations with fewer bits.',Distillation='Train a student to reproduce signals from a teacher.',Pruning='Remove parameters or structured components to reduce work.',Caching='Keep intermediate results for reuse across inference steps.',Speculation='Propose multiple tokens and verify them with a target model.',Offloading='Delegate computation to another device or service.',Scheduling='Choose when and where to execute inference work.',Parallelism='Divide computation between concurrent workers.',Adaptation='Adjust a pretrained model to a task, domain or user.').items():D[a]['d']=d
for a in ['TinyDolphin','StableLM','GPT-Neo','Llama','Gemma','Qwen','DeepSeek','Falcon','OPT','Mistral','MobileBERT','GPT','T5','RoBERTa','Phi','TinyLlama','BLOOM','GPT-2','GPT-4','Mixtral','Whisper','MobileNet','SqueezeLLM','SpinQuant','MiniLM','Vicuna','BART','MobileLLM','SmolLM','PaLM']:add(a,'Model','',a+r'[0-9.]*')
for a in ['Foundation models','Scaling laws','Systematic reviews','Few-shot learning','PRISMA','Compute-optimal training']:add(a,'Background','',a.rstrip('s').replace(' ','[ -]'))
D['KV cache']['p']='kv[ -]cache|key.value cache'
D['CALM']['d']='Confident Adaptive Language Modeling uses confidence to decide when to exit inference.'
D['CALM']['p']='confident adaptive language modeling|calm'
D['Foundation models']['p']='foundation models?'
D['Systematic reviews']['p']=r'systematic (literature |mapping )?(review|studies)\b'
D['Scaling laws']['p']='scaling laws|compute.optimal'
D['Few-shot learning']['p']='few.shot'
D['Compute-optimal training']['p']='compute.optimal'
for a in ['Weight-only quantization','Mixed-precision quantization','Attention head pruning','Vocabulary and embedding pruning','Teacher–student distillation','Instruction distillation','Reasoning distillation','Multimodal distillation','Sparse and linear attention','Low-rank compression','Key–value cache compression','Context and prompt compression','Combined compression pipelines','Token scheduling','Runtime memory management','Offline inference','Fallback to larger models','Thermal-aware inference','Energy-aware inference','Latency-aware inference','State-space models','Recurrent models','Early-exit','Efficient transformer architectures','Compact decoder-only architectures','Compact encoder–decoder architectures','Dynamic voltage and frequency scaling','Personalization','Retrieval-augmented generation','Model compression','Deployment envelope','Cache quantization','Context management','Edge AI','Local inference','Small language models','Tiny foundation models','Vision–language models','General-purpose tiny models','Local retrieval','Hardware acceleration','Streaming','Prompt engineering','Model routing','Model scaling','Dense models','Conditional computation','Retrieval memory','Calibration','Confidence estimation','Token pruning','Parameter-efficient fine-tuning']:
 if a not in D:add(a,'Survey topic','',re.escape(a).replace('–','[–-]').replace(r'\-','[–-]'))
D['Systematic reviews']['p']=r'systematic (literature |mapping )?(reviews?|studies)\b'
D['Translation']['p']='translat|interpretation'
D['S4']['d']='Structured state space sequence model for long sequences. See Gu et al. for the foundational architecture.'
D['Control']['p']='robot|navigat|drone|text.to.action|automation|uav|control system'
D['Connectivity']['p']='bandwidth|offline|communicat|wireless'
D['RAG']['p']=r'retrieval.augmented|\brag\b'
for a,d in zip(['Memory','Speed','Power','Trust','Connectivity','Quality'],['Memory pressure includes model weights, activations, workspaces and cached states.','Response time and throughput determine how quickly users see useful output.','Energy is work consumed over time. Sustained power and cooling influence throttling.','Privacy, security, robustness and safe action execution affect whether a local system can be trusted.','Network availability and bandwidth constrain cooperation with remote models.','Task success, factual correctness, calibration and output reliability can change after compression.']):D[a]['d']=d
for a,d in zip(['Generation','Reasoning','Translation','Dialogue','Retrieval','Control','Speech','Vision','Classification','Coding','Summarization'],['Produce a sequence from a prompt or other input. This broad index also captures inference and decoding.','Derive an answer through intermediate computations, such as a mathematical solution.','Render input in another language, potentially as speech arrives.','Maintain a conversation across turns while preserving the relevant context.','Find relevant stored passages or representations for a query.','Translate an instruction into an action or a plan that an external system can validate.','Process spoken input, for example by transcribing audio.','Interpret images or combine visual inputs with language.','Assign a label or detect a target condition in an input.','Generate or transform program code.','Condense input while retaining its most important facts.']):D[a]['d']=d

for a,v in D.items():
 rx=re.compile(r'(?<!\w)(?:'+v['p']+r')'+(r'[a-z]*' if '|' in v['p'] else r'(?!\w)'),re.I)
 v['lines']=[p['n'] for p in P if rx.search(re.sub(r'\[.*?\]','',p['text']))]
 for k,x in S.items():
  x['count']=C[k];x.setdefault('tags',[])
  if rx.search(x['title']+' '+x['abstract']) or (a in ['S4','GQA','vLLM','GPTQ','AWQ','Mamba','CALM'] and k.endswith(a)):x['tags'].append(a)
  if not v['d'] and a in x['tags'] and (a.lower() in x['title'].lower() or k.endswith(a)) and v['g'] in ['Technology','System']:v['d']=x['title']
 if not v['d'] and v['lines']:
  options=[s for p in P if p['n'] in v['lines'] for s in re.split(r'(?<=\.) ',p['text']) if rx.search(s) and len(s)>45]
  if options:v['d']=min(options,key=lambda s:(not s.lower().startswith(a.lower()),len(s)))
 if not v['d']:v['d']='Metadata indicator matching '+v['p'].replace('|',', ')+'.'
def links(x):
 return [k for k in S if k!=x and any(x in g and k in g for g in G)]
for k,x in S.items():x['co']=links(k)
print('co',sum(bool(x['co']) for x in S.values()),'no tags',[k for k,x in S.items() if not x['tags']])
print([a for a in D if D[a]['g']=='System'])
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.decomposition import TruncatedSVD
import numpy as np
A=list(S.values())
A.sort(key=lambda x:(-x['count'],x['id']))
def sim(docs,**kw):
 m=TfidfVectorizer(**kw).fit_transform(docs)
 return (m@m.T).toarray()
docs=[x['title']+' '+x['abstract'] for x in A]
titles=[x['title'] for x in A]
emb=TruncatedSVD(n_components=3,random_state=42).fit_transform(TfidfVectorizer(stop_words='english').fit_transform(docs))
sims=[sim(titles,stop_words='english'),sim(titles,analyzer='char_wb',ngram_range=(3,5)),sim(docs,stop_words='english'),sim([' '.join('t'+str(list(D).index(a)) for a in x['tags']) for x in A])]
for i,x in enumerate(A):
 x['xy']=emb[i,1:].round(5).tolist()
 x['near']=[A[j]['id'] for j in np.argsort(-sims[2][i]) if i!=j][:5]
 if not x['co']:continue
 x['scores']=[]
 for m in sims:
  order=sorted([j for j,y in enumerate(A) if y['count'] and j!=i],key=lambda j:(-m[i,j],A[j]['id']))
  ranks=[z for z,j in enumerate(order,1) if A[j]['id'] in x['co']]
  x['scores'].append(round(sum(h/r for h,r in enumerate(ranks,1))/len(ranks),6))
for a in list(D):
 v=D[a]
 if not v['lines'] and not any(a in x['tags'] for x in A) and not any(a==r[0] for z in T for r in z['rows']):del D[a];continue
 if v['d'].startswith('Metadata indicator') and v['g'] in ['Model','Technology','System']:
  for x in A:
   if a in x['tags']:
    v['d']=next((s for s in re.split(r'(?<=\.) ',x['abstract']) if a.lower() in s.lower()),x['title']);break
for x in A:
 x['hasAbstract']=bool(x['abstract'])
 x['signals']=[s for s in re.split(r'(?<=[.!?])\s+',x.pop('abstract')) if re.search(r'\d\s*(%|×|x\b|ms\b|tokens|GB|MB|W\b)',s) and '©' not in s][:3]
for a in ['Layer pruning','Head pruning','Attention head pruning']:D[a]['see']='Layer/head pruning'
print(len(D),[(x['id'],x['year']) for x in A[:6]],len([x for x in A if x['signals']]))
Path('site/data.js').write_text('const DATA='+json.dumps([A,D,T,P,G],ensure_ascii=False))
