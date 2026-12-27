import {readdirSync,readFileSync,writeFileSync} from "node:fs";
const f=readdirSync("/input")[0];
const b=readFileSync("/input/"+f);
// walk backwards, hash table open addressing on line bytes
let lines=0; for(let i=0;i<b.length;i++) if(b[i]===10) lines++;
let cap=1; while(cap<lines*4) cap*=2;
const table=new Int32Array(cap).fill(-1); // start offset of kept line, -1 empty; store start+1? use separate
const starts=new Int32Array(cap);
const lens=new Int32Array(cap);
const keepStart=[]; const keepLen=[];
let end=b.length; // exclusive, b[end-1]=10
while(end>0){
  let start=end-1;
  while(start>0 && b[start-1]!==10) start--;
  const len=end-1-start; // without LF
  // hash
  let h=2166136261>>>0;
  for(let i=start;i<start+len;i++){h^=b[i];h=Math.imul(h,16777619);}
  h^=len; let idx=h&(cap-1);
  let found=false;
  while(table[idx]!==-1){
    if(lens[idx]===len){
      let eq=true; const s=starts[idx];
      for(let i=0;i<len;i++) if(b[s+i]!==b[start+i]){eq=false;break;}
      if(eq){found=true;break;}
    }
    idx=(idx+1)&(cap-1);
  }
  if(!found){table[idx]=1;starts[idx]=start;lens[idx]=len;keepStart.push(start);keepLen.push(len);}
  end=start;
}
keepStart.reverse();keepLen.reverse();
let total=0; for(const l of keepLen) total+=l+1;
const out=Buffer.alloc(total); let o=0;
for(let i=0;i<keepStart.length;i++){b.copy(out,o,keepStart[i],keepStart[i]+keepLen[i]);o+=keepLen[i];out[o++]=10;}
writeFileSync("/output/"+f.replace(/\.in$/,".out"),out);
