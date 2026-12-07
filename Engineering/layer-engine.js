/* Aural REA: deterministic constituent discovery, in a dedicated Worker.
 * No ML, network, DOM or ground-truth stems here. NMF is a soft spectral
 * partition, not a guarantee of physically independent sources.
 */
'use strict';
const SR=16000,N=2048,F=N/2+1,K=16,EPS=1e-9,TRAIN=384,ITERS=32,PROJECT=8;
let state=null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const win=Float32Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N));
const rev=new Uint16Array(N),cs=new Float64Array(N/2),sn=new Float64Array(N/2);
for(let i=0,j=0;i<N;i++){rev[i]=j;let b=N>>1;while(b&&(j&b)){j^=b;b>>=1;}j^=b;}
for(let i=0;i<N/2;i++){cs[i]=Math.cos(2*Math.PI*i/N);sn[i]=-Math.sin(2*Math.PI*i/N);}
const re=new Float64Array(N),im=new Float64Array(N);
function fft(inverse=false){
 for(let i=0;i<N;i++){let j=rev[i];if(j>i){let x=re[i];re[i]=re[j];re[j]=x;x=im[i];im[i]=im[j];im[j]=x;}}
 for(let l=2;l<=N;l*=2){let half=l>>1,d=N/l;for(let a=0;a<N;a+=l)for(let j=0;j<half;j++){
  let b=a+j,c=b+half,z=j*d,u=cs[z],v=inverse?-sn[z]:sn[z],x=re[c]*u-im[c]*v,y=re[c]*v+im[c]*u;
  re[c]=re[b]-x;im[c]=im[b]-y;re[b]+=x;im[b]+=y;
 }}
 if(inverse)for(let i=0;i<N;i++){re[i]/=N;im[i]/=N;}
}
function spectrum(x,center){
 for(let i=0;i<N;i++){re[i]=(x[center-N/2+i]||0)*win[i];im[i]=0;}fft();
}
function progress(phase,pct){postMessage({kind:'progress',phase,pct:Math.round(pct)});}
function normalize(W,H,T){
 for(let k=0;k<K;k++){let s=EPS;for(let f=0;f<F;f++)s+=W[f*K+k];
  for(let f=0;f<F;f++)W[f*K+k]/=s;
  if(H)for(let t=0;t<T;t++)H[k*T+t]*=s;
 }
}
// Deterministic diverse spectral seeds; energy weighting avoids choosing silence.
// The fit uses KL multiplicative updates, as in the Python prototype; frame
// subsampling and the smaller iteration budget are browser adaptations.
function seeds(V,T){
 const W=new Float32Array(F*K),norms=new Float64Array(T),energy=new Float64Array(T),best=new Float64Array(T);
 let first=0;
 for(let t=0;t<T;t++){let e=0,n=0;for(let f=0;f<F;f++){let v=V[f*T+t];e+=v;n+=v*v;}norms[t]=Math.sqrt(n)+EPS;energy[t]=e;if(e>energy[first])first=t;}
 best.fill(1);const used=new Set();let pick=first;
 for(let k=0;k<K;k++){
  used.add(pick);for(let f=0;f<F;f++)W[f*K+k]=V[f*T+pick]+Math.max(1e-8,energy[pick]/F*.003);
  let next=0,high=-1;
  for(let t=0;t<T;t++){
   let dot=0;for(let f=0;f<F;f++)dot+=V[f*T+t]*V[f*T+pick];
   best[t]=Math.min(best[t],Math.max(0,1-dot/(norms[t]*norms[pick])));
   let score=used.has(t)?-1:best[t]*Math.sqrt(energy[t]);
   if(score>high){high=score;next=t;}
  }
  pick=next;
 }
 normalize(W,null,T);return W;
}
function initialH(V,W,T){
 const H=new Float32Array(K*T),norm=new Float64Array(K);
 for(let f=0;f<F;f++)for(let k=0;k<K;k++)norm[k]+=W[f*K+k]**2;
 for(let f=0;f<F;f++)for(let k=0;k<K;k++){let w=W[f*K+k];if(w<EPS)continue;for(let t=0;t<T;t++)H[k*T+t]+=w*V[f*T+t];}
 for(let k=0;k<K;k++)for(let t=0;t<T;t++)H[k*T+t]=Math.max(EPS,H[k*T+t]/(norm[k]+EPS));
 return H;
}
function ratio(V,W,H,T,R){
 R.fill(0);
 for(let f=0;f<F;f++){let a=f*T,b=f*K;for(let k=0;k<K;k++){let w=W[b+k],h=k*T;for(let t=0;t<T;t++)R[a+t]+=w*H[h+t];}
  for(let t=0;t<T;t++)R[a+t]=V[a+t]/Math.max(EPS,R[a+t]);
 }
}
function updateH(W,H,T,R,Q){
 Q.fill(0);
 for(let f=0;f<F;f++){let a=f*T,b=f*K;for(let k=0;k<K;k++){let w=W[b+k],h=k*T;for(let t=0;t<T;t++)Q[h+t]+=w*R[a+t];}}
 for(let i=0;i<H.length;i++)H[i]=Math.max(EPS,H[i]*Q[i]); // columns of W sum to 1
}
function updateW(W,H,T,R){
 const den=new Float64Array(K);for(let k=0;k<K;k++)for(let t=0;t<T;t++)den[k]+=H[k*T+t];
 for(let f=0;f<F;f++){let a=f*T,b=f*K;for(let k=0;k<K;k++){let s=0,h=k*T;for(let t=0;t<T;t++)s+=H[h+t]*R[a+t];W[b+k]=Math.max(EPS,W[b+k]*s/(den[k]+EPS));}}
 normalize(W,H,T);
}
function fit(V,T){
 const W=seeds(V,T),H=initialH(V,W,T),R=new Float32Array(V.length),Q=new Float32Array(H.length);
 for(let i=0;i<ITERS;i++){
  ratio(V,W,H,T,R);updateH(W,H,T,R,Q);ratio(V,W,H,T,R);updateW(W,H,T,R);
  if(i%2===0||i===ITERS-1)progress('Learning sound patterns',20+45*(i+1)/ITERS);
 }
 return W;
}
function project(V,W,T){
 const all=new Float32Array(K*T),B=96;
 for(let start=0;start<T;start+=B){
  let n=Math.min(B,T-start),part=new Float32Array(F*n);
  for(let f=0;f<F;f++)part.set(V.subarray(f*T+start,f*T+start+n),f*n);
  let H=initialH(part,W,n),R=new Float32Array(part.length),Q=new Float32Array(H.length);
  for(let i=0;i<PROJECT;i++){ratio(part,W,H,n,R);updateH(W,H,n,R,Q);}
  for(let k=0;k<K;k++)all.set(H.subarray(k*n,(k+1)*n),k*T+start);
  progress('Locating patterns in time',65+25*(start+n)/T);
 }
 return all;
}
function quantile(a,q){if(!a.length)return 0;a.sort((x,y)=>x-y);return a[Math.floor((a.length-1)*q)];}
function cosine(a,b){let x=0,y=0,z=0;for(let i=0;i<a.length;i++){x+=a[i]*b[i];y+=a[i]**2;z+=b[i]**2;}return x/Math.sqrt(y*z+1e-20);}
function fingerprint(W,H,T,k,hop){
 const hz=SR/N,p=new Float64Array(F),a=new Float64Array(T);
 let ps=0,mx=0,cent=0,wn=0;
 for(let f=0;f<F;f++){let v=W[f*K+k]**2;p[f]=v;ps+=v;wn+=v;}
 for(let f=0;f<F;f++){p[f]/=Math.max(ps,EPS);mx=Math.max(mx,p[f]);cent+=f*hz*p[f];}
 const peaks=[];for(let f=1;f<F-1;f++)if(p[f]>=p[f-1]&&p[f]>p[f+1]&&p[f]>.015*mx)peaks.push(f);
 if(!peaks.length){let b=1;for(let f=2;f<F;f++)if(p[f]>p[b])b=f;peaks.push(b);}
 // Quadratic interpolation of log power removes most FFT-bin pitch quantization.
 const peakHz=new Float64Array(F);
 for(const f of peaks){const l=Math.log(Math.max(p[f-1],1e-20)),c=Math.log(Math.max(p[f],1e-20)),r=Math.log(Math.max(p[f+1],1e-20)),den=l-2*c+r;peakHz[f]=(f+(den<0?clamp(.5*(l-r)/den,-.5,.5):0))*hz;}
 const strongest=peaks.slice().sort((a,b)=>p[b]-p[a]).slice(0,5),roots=[];
 for(let f of strongest)for(let n=1;n<=4;n++){let q=peakHz[f]/n;if(q>=38&&q<=1800)roots.push(q);}
 let root=Math.max(38,peakHz[strongest[0]]),best=0,peakSum=0;
 for(let f of peaks)peakSum+=p[f];
 for(let r of roots){let score=0;for(let f of peaks){let v=peakHz[f],o=Math.max(1,Math.round(v/r));if(o<=24&&Math.abs(v-o*r)<=Math.max(hz*1.1,v*.012))score+=p[f]/Math.sqrt(o);}if(score>best){best=score;root=r;}}
 let harmonic=[];for(let n=1;n<=12;n++){let q=0,b=n*root,tol=Math.max(hz*1.1,b*.015);for(let f=Math.max(0,Math.ceil((b-tol)/hz));f<=Math.min(F-1,Math.floor((b+tol)/hz));f++)q+=p[f];harmonic.push(Math.sqrt(q));}
 const norm=Math.sqrt(harmonic.reduce((s,x)=>s+x*x,0))+EPS;harmonic=harmonic.map(x=>x/norm);
 let am=0;for(let t=0;t<T;t++){a[t]=H[k*T+t]*Math.sqrt(wn);am=Math.max(am,a[t]);}
 let duty=0,variation=0,on=[],off=[];for(let t=0;t<T;t++){let v=a[t]/Math.max(am,EPS);if(v>.15)duty++;if(t){let d=v-a[t-1]/Math.max(am,EPS);variation+=Math.abs(d);on.push(Math.max(0,d));off.push(Math.max(0,-d));}}
 const periodic=clamp(best/Math.max(peakSum,EPS),0,1);
 return {root,cent,periodic,a,feature:[...harmonic,.5*duty/T,.5*variation/Math.max(1,T-1),.5*quantile(on,.9),.5*quantile(off,.9),.5*(1-periodic)]};
}
function completeLink(fp,trace=null){
 let groups=fp.map((_,i)=>[i]),D=fp.map((a,i)=>fp.map((b,j)=>i===j?0:Math.max(0,1-cosine(a.feature,b.feature),Math.max(0,Math.abs(Math.log2(a.root/b.root))-1.5)*.2)));
 while(groups.length>1){let best=.1000001,bi=-1,bj=-1;for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;j++){
  let d=0;for(let a of groups[i])for(let b of groups[j])d=Math.max(d,D[a][b]);
  if(d<best){best=d;bi=i;bj=j;}
 }if(bi<0)break;if(trace)trace.push({left:groups[bi].slice(),right:groups[bj].slice(),distance:best});groups[bi].push(...groups[bj]);groups.splice(bj,1);}
 return groups;
}
// Relationship evidence is independent of the acoustic grouping and naming.
function corr(a,b,lag=0){
 let n=0,x=0,y=0,xx=0,yy=0,xy=0;
 for(let i=Math.max(0,-lag);i<Math.min(a.length,b.length-lag);i++){let u=a[i],v=b[i+lag];n++;x+=u;y+=v;xx+=u*u;yy+=v*v;xy+=u*v;}
 let p=xx-x*x/Math.max(1,n),q=yy-y*y/Math.max(1,n);
 return n>3&&p>1e-9&&q>1e-9?clamp((xy-x*y/n)/Math.sqrt(p*q),-1,1):0;
}
function unit(a){let m=0;for(let x of a)m=Math.max(m,x);return Float64Array.from(a,x=>x/Math.max(m,EPS));}
function relationProfile(g,fp,T,hop){
 const sum=new Float64Array(T),pitch=new Float64Array(T),harmonic=new Float64Array(12);pitch.fill(NaN);
 let total=0;
 for(const k of g.members){const p=fp[k];let w=0;for(let t=0;t<T;t++){sum[t]+=p.a[t];w+=p.a[t];}total+=w;for(let i=0;i<12;i++)harmonic[i]+=p.feature[i]*w;}
 for(let i=0;i<12;i++)harmonic[i]/=Math.max(total,EPS);
 const activity=unit(sum),onsets=new Float64Array(T),events=[];
 let peak=0;for(let t=1;t<T;t++){onsets[t]=Math.max(0,activity[t]-activity[t-1]);peak=Math.max(peak,onsets[t]);}
 const floor=Math.max(.035,.15*peak),gap=Math.max(1,Math.round(.10/(hop/SR)));
 for(let t=1;t<T;t++)if(onsets[t]>=floor&&onsets[t]>=(onsets[t-1]||0)&&onsets[t]>=(onsets[t+1]||0)){
  let last=events[events.length-1];if(last!==undefined&&t-last<=gap){if(onsets[t]>onsets[last])events[events.length-1]=t;}else events.push(t);
 }
 for(let t=0;t<T;t++)if(activity[t]>=.12){
  let strongest=null,weight=0;for(let k of g.members){const p=fp[k];if(p.periodic>.45&&p.a[t]>weight){strongest=p;weight=p.a[t];}}
  if(strongest&&weight>=.60*sum[t])pitch[t]=69+12*Math.log2(strongest.root/440);
 }
 const n=Math.max(1,Math.round(2/(hop/SR))),phrase=[];
 for(let t=0;t<T;t+=n){let v=0,j=t;for(;j<Math.min(T,t+n);j++)v+=activity[j];phrase.push(v/Math.max(1,j-t));}
 return {activity,events,pitch,harmonic,phrase};
}
function eventMatch(a,b,lag,tol,T){
 let count=0,j=0;for(let x of a){let target=x+lag;if(target<0||target>=T)continue;while(j<b.length&&b[j]<target-tol)j++;if(j<b.length&&b[j]<=target+tol){count++;j++;}}
 const dice=2*count/Math.max(1,a.length+b.length),chance=Math.min(.95,(2*tol+1)*(a.length+b.length)/(2*Math.max(1,T)));
 return {count,dice,lift:(dice-chance)/Math.max(.05,1-chance)};
}
// Compare note-event contours across silence, not just adjacent active frames.
function eventPitch(p,at,dt){
 const span=Math.max(1,Math.round(.18/dt));for(let t=at;t<Math.min(p.pitch.length,at+span);t++)if(Number.isFinite(p.pitch[t]))return p.pitch[t];return NaN;
}
function matchedEventPitch(a,b,lag,tol,dt){
 let j=0,pairs=[];
 for(let x of a.events){const target=x+lag;while(j<b.events.length&&b.events[j]<target-tol)j++;if(j>=b.events.length)break;if(b.events[j]>target+tol)continue;
  const u=eventPitch(a,x,dt),v=eventPitch(b,b.events[j++],dt);if(Number.isFinite(u)&&Number.isFinite(v))pairs.push([u,v]);
 }
 let changes=0,parallel=0;for(let i=1;i<pairs.length;i++){let da=pairs[i][0]-pairs[i-1][0],db=pairs[i][1]-pairs[i-1][1];if(Math.abs(da)>.7||Math.abs(db)>.7){changes++;if(Math.abs(da)>.7&&Math.abs(db)>.7&&Math.abs(da-db)<1.2)parallel++;}}
 return {count:pairs.length,changes,parallel,contour:parallel/Math.max(1,changes)};
}
function pairFeatures(a,b,dt){
 const T=a.activity.length,tol=dt<=.13?Math.max(0,Math.floor(.075/dt)):0;
 const synchronous=eventMatch(a.events,b.events,0,tol,T),envelope=corr(a.activity,b.activity),phrase=corr(a.phrase,b.phrase);
 let joint=0,ma=0,mb=0,same=0,pitchCount=0,octaves=new Map(),pitchChanges=0,parallelChanges=0;
 for(let t=0;t<T;t++){
  let x=a.activity[t]>=.12,y=b.activity[t]>=.12;if(x)ma++;if(y)mb++;if(x&&y)joint++;
  if(Number.isFinite(a.pitch[t])&&Number.isFinite(b.pitch[t])){
   let delta=b.pitch[t]-a.pitch[t],o=Math.round(delta/12);pitchCount++;
   if(Math.abs(delta-o*12)<.75){if(o===0)same++;else octaves.set(o,(octaves.get(o)||0)+1);}
   if(t&&Number.isFinite(a.pitch[t-1])&&Number.isFinite(b.pitch[t-1])){let da=a.pitch[t]-a.pitch[t-1],db=b.pitch[t]-b.pitch[t-1];if(Math.abs(da)>.7||Math.abs(db)>.7){pitchChanges++;if(Math.abs(da)>.7&&Math.abs(db)>.7&&Math.abs(da-db)<1.2)parallelChanges++;}}
  }
 }
 let oct=0;for(let n of octaves.values())oct=Math.max(oct,n);
 const eventContour=matchedEventPitch(a,b,0,tol,dt);
 let delay={lag:0,count:0,lift:0,dice:0,correlation:0};
 for(let l=1;l<= (dt<=.10?Math.min(24,Math.floor(.8/dt)):0);l++)for(let sign of [-1,1]){
  let k=l*sign;if(Math.abs(k*dt)<.10)continue;let m=eventMatch(a.events,b.events,k,tol,T),c=corr(a.activity,b.activity,k);
  if(m.count>=4&&c>.55&&(m.lift>delay.lift+1e-8||(Math.abs(m.lift-delay.lift)<1e-8&&c>delay.correlation)))delay={...m,lag:k,correlation:c};
 }
 const delayedPitch=delay.lag?matchedEventPitch(a,b,delay.lag,tol,dt):{count:0,changes:0,parallel:0,contour:0};
 return {eventContour,delayedPitch,dt,onsetCountA:a.events.length,onsetCountB:b.events.length,onsets:synchronous.count,onsetLift:synchronous.lift,onsetDice:synchronous.dice,envelope,phrase,coactivity:joint/Math.max(1,ma+mb-joint),timbre:cosine(a.harmonic,b.harmonic),pitchCount,pitchOverlap:pitchCount/Math.max(1,joint),octave:oct/Math.max(1,pitchCount),unison:same/Math.max(1,pitchCount),pitchChanges,parallelChanges,contour:parallelChanges/Math.max(1,pitchChanges),delaySeconds:delay.lag*dt,delayCount:delay.count,delayLift:delay.lift,delayCorrelation:delay.correlation};
}
// Explicit evidence gates; these are not calibrated probabilities.
// Relatedness is not identity. Shared beat alone never attaches a layer.
function decideRelation(m){
 const reasons=[],gates={};
 const on=gates.onsets=m.onsets>=4&&m.onsetLift>=.48&&m.onsetDice>=.62;
 const e=m.eventContour||{},d=m.delayedPitch||{};
 const continuous=m.pitchChanges>=3&&m.parallelChanges>=3&&m.contour>=.7;
 const discrete=e.count>=4&&e.changes>=3&&e.parallel>=3&&e.contour>=.7;
 const pitch=gates.pitch=m.pitchCount>=8&&m.pitchOverlap>=.4&&(continuous||discrete);
 const oct=gates.octave=pitch&&m.octave>=.75,unison=gates.unison=pitch&&m.unison>=.75;
 const timbre=gates.timbre=m.timbre>=.92;
 const phase=gates.phrase=m.phrase>=.70&&m.coactivity>=.25;
 const offset=gates.offset=m.delayCount>=4&&m.delayLift>=.58&&m.delayLift>m.onsetLift+.18&&m.delayCorrelation>=.65;
 const delay=gates.delay=offset&&timbre&&d.count>=4&&d.changes>=3&&d.parallel>=3&&d.contour>=.7;
 if(oct)reasons.push('Octave-like pitch movement');else if(unison)reasons.push('Shared pitch movement');else if(pitch)reasons.push('Parallel pitch changes');
 if(timbre)reasons.push('Similar harmonic timbre');
 if(on)reasons.push('Synchronized attacks');
 if(phase)reasons.push('Shared phrase activity');
 if(delay)reasons.push('Possible delayed copy · '+Math.round(Math.abs(m.delaySeconds)*1000)+' ms');else if(offset)reasons.push('Staggered activity');
 const attach=oct||unison||(timbre&&on&&m.envelope>=.50)||(timbre&&pitch);
 const rank=attach?(timbre&&pitch?4:3):delay||pitch?2:reasons.length?1:0;
 return {reasons,rank,attach,gates};
}
function layerRelations(groups,fp,T,hop){
 const profiles=groups.map(g=>relationProfile(g,fp,T,hop)),pairs=[];
 for(let a=0;a<groups.length;a++)for(let b=a+1;b<groups.length;b++){
  let features=pairFeatures(profiles[a],profiles[b],hop/SR);
  pairs.push({a:groups[a].id,b:groups[b].id,...decideRelation(features),features});
 }
 return pairs;
}

// Decision evidence, not another separator. Reuse the exact fingerprints and
// merge sequence; retain a bounded time profile rather than full W/H arrays.
function factorDiagnostics(W,fp,groups,merges,hop,len){
 const step=Math.max(.25,Math.ceil(len/SR/240*4)/4),n=Math.ceil(len/SR/step),hz=SR/N;
 const rnd=x=>Number.isFinite(x)?+x.toFixed(5):null;
 const energy=fp.map(p=>p.a.reduce((s,x)=>s+x*x,0)),ref=Math.max(EPS,...energy);
 const factors=fp.map((p,k)=>{
  let max=0;for(let f=0;f<F;f++)max=Math.max(max,W[f*K+k]);
  let pow=0,low=0,high=0;const peaks=[];
  for(let f=0;f<F;f++){const a=W[f*K+k],q=a*a;pow+=q;if(f*hz<180)low+=q;if(f*hz>=2000)high+=q;
   if(f>0&&f<F-1&&a>=W[(f-1)*K+k]&&a>W[(f+1)*K+k]&&a>=max*.035)peaks.push([f*hz,rnd(a/Math.max(max,EPS))]);
  }
  const bins=new Float64Array(n);let peak=0;for(let t=0;t<p.a.length;t++){const i=Math.min(n-1,Math.floor(t*hop/SR/step));bins[i]=Math.max(bins[i],p.a[t]);peak=Math.max(peak,p.a[t]);}
  return {id:k,group:groups.find(g=>g.members.includes(k)).id,rootHz:rnd(p.root),centroidHz:rnd(p.cent),periodicity:rnd(p.periodic),feature:p.feature.map(rnd),relativeActivationEnergy:rnd(energy[k]/ref),lowPower:rnd(low/Math.max(pow,EPS)),highPower:rnd(high/Math.max(pow,EPS)),peaks:peaks.sort((a,b)=>b[1]-a[1]).slice(0,10),activity:Array.from(bins,a=>rnd(a/Math.max(peak,EPS)))};
 });
 const pairs=[];
 for(let i=0;i<fp.length;i++)for(let j=i+1;j<fp.length;j++){const a=fp[i],b=fp[j],shape=Math.max(0,1-cosine(a.feature,b.feature)),register=Math.max(0,Math.abs(Math.log2(a.root/b.root))-1.5)*.2;pairs.push([i,j,rnd(shape),rnd(register),rnd(Math.max(shape,register))]);}
 return {schema:'aural.factor-decisions.v1',factorActivityStep:step,activityDefinition:'max activation per bin normalized to each factor peak; not acoustic dB',featureOrder:[...Array.from({length:12},(_,i)=>'harmonic'+(i+1)),'0.5*duty','0.5*variation','0.5*onsetP90','0.5*releaseP90','0.5*(1-periodicity)'],peakDefinition:'FFT bin Hz, magnitude relative to factor maximum',pairColumns:['factorA','factorB','shapeDistance','registerPenalty','distance'],threshold:.1000001,factors,pairs,merges:merges.map(m=>({...m,distance:rnd(m.distance)}))};
}

function buildGroups(W,H,T,hop,len,partition=null){
 const merges=[],fp=Array.from({length:K},(_,k)=>fingerprint(W,H,T,k,hop)),groups=partition||completeLink(fp,merges),step=Math.max(.25,Math.ceil((len/SR)/1200*4)/4),n=Math.ceil(len/SR/step),items=[];
 for(let members of groups){
  let a=new Float64Array(T),energy=0,root=0,cent=0,weight=0;
  for(let k of members){let sum=0;for(let t=0;t<T;t++){a[t]+=fp[k].a[t];sum+=fp[k].a[t];}root+=fp[k].root*sum;cent+=fp[k].cent*sum;weight+=sum;}
  let max=0;for(let v of a){max=Math.max(max,v);energy+=v*v;}
  const activity=new Float32Array(n),counts=new Uint16Array(n);
  for(let t=0;t<T;t++){let i=Math.min(n-1,Math.floor(t*hop/SR/step));activity[i]+=a[t]/Math.max(max,EPS);counts[i]++;}
  for(let i=0;i<n;i++)if(counts[i])activity[i]/=counts[i];
  let peak=0;for(let i=1;i<n;i++)if(activity[i]>activity[peak])peak=i;
  const intervals=[];let start=-1;for(let i=0;i<=n;i++){let on=i<n&&activity[i]>=.12;if(on&&start<0)start=i;if(!on&&start>=0){intervals.push([start*step,Math.min(i*step,len/SR)]);start=-1;}}
  items.push({members,activity,intervals,energy,root:root/Math.max(weight,EPS),centroid:cent/Math.max(weight,EPS),peak:peak*step,step});
 }
 items.sort((a,b)=>b.energy-a.energy);
 // Keep weak candidates too: a quiet bell can be the interesting part.
 for(let i=0;i<items.length;i++){
  const q=items[i];q.id=i;q.relativeEnergy=q.energy/Math.max(items[0].energy,EPS);
  let overlap=0;for(let j=0;j<items.length;j++)if(i!==j){let other=items[j],spectral=0;
   for(let a of q.members)for(let b of other.members){let dot=0,aa=0,bb=0;for(let f=0;f<F;f++){let x=W[f*K+a],y=W[f*K+b];dot+=x*y;aa+=x*x;bb+=y*y;}spectral=Math.max(spectral,dot/Math.sqrt(aa*bb+1e-20));}
   overlap=Math.max(overlap,spectral*Math.max(0,cosine(q.activity,other.activity)));
  }q.overlap=overlap;
 }
 return {groups:items,relations:layerRelations(items,fp,T,hop),diagnostics:factorDiagnostics(W,fp,items,merges,hop,len)};
}
// Compact auditory landmarks; reuse mixture analysis, not a second separation pass.
function navigationProfile(V,T,hop){
 const dt=hop/SR,chroma=new Float32Array(T*12),flux=new Float32Array(T),bands=[new Float32Array(T),new Float32Array(T),new Float32Array(T)],hz=SR/N;
 for(let t=0;t<T;t++){
  let peak=0;for(let f=2;f<F-1;f++)peak=Math.max(peak,V[f*T+t]);
  for(let f=2;f<F-1;f++){
   const v=V[f*T+t],freq=f*hz;
   if(t&&freq>=30){const b=freq<200?0:freq<1800?1:2;bands[b][t]+=Math.max(0,Math.log1p(100*v)-Math.log1p(100*V[f*T+t-1]));}
   if(freq<45||freq>3500||v<peak*.075||v<V[(f-1)*T+t]||v<=V[(f+1)*T+t])continue;
   const l=Math.log(Math.max(V[(f-1)*T+t],EPS)),c=Math.log(Math.max(v,EPS)),r=Math.log(Math.max(V[(f+1)*T+t],EPS)),den=l-2*c+r,off=den<0?clamp(.5*(l-r)/den,-.5,.5):0;
   const n=Math.round(69+12*Math.log2((f+off)*hz/440));chroma[t*12+((n%12+12)%12)]+=Math.pow(v,1.3)/Math.sqrt(freq);
  }
  let p=0;for(let i=0;i<12;i++)p+=chroma[t*12+i]**2;
  p=Math.sqrt(p);if(p>EPS)for(let i=0;i<12;i++)chroma[t*12+i]/=p;
 }
 // General attack cues, never automatically converted into additional drums.
 for(const b of bands){const q=quantile(Array.from(b),.95);if(q>EPS)for(let i=0;i<T;i++)flux[i]=Math.max(flux[i],b[i]/q);}
 const attacks=[];for(let t=1;t<T-1;t++)if(flux[t]>=1&&flux[t]>=flux[t-1]&&flux[t]>flux[t+1]&&(!attacks.length||t*dt-attacks.at(-1).t>=.08))attacks.push({t:t*dt,strength:Math.min(3,flux[t])});
 return {chroma,dt,T,attacks};
}
function phraseMatches(nav,at,duration=4){
 const {chroma,dt,T}=nav,total=T*dt,start=clamp(at,0,Math.max(0,total-duration));
 if(total<duration*2)return {start,duration,matches:[]};
 const count=32,query=new Float32Array(count*12),target=new Float32Array(count*12);
 function sample(out,t,d){for(let k=0;k<count;k++){const p=clamp((t+(k+.5)*d/count)/dt,0,T-1),a=Math.floor(p),b=Math.min(T-1,a+1),x=p-a;let norm=0;
  for(let j=0;j<12;j++){const v=chroma[a*12+j]*(1-x)+chroma[b*12+j]*x;out[k*12+j]=v;norm+=v*v;}
  norm=Math.sqrt(norm);if(norm>EPS)for(let j=0;j<12;j++)out[k*12+j]/=norm;
 }}
 sample(query,start,duration);let valid=0;for(let k=0;k<count;k++){let sum=0;for(let j=0;j<12;j++)sum+=query[k*12+j];if(sum>EPS)valid++;}
 if(valid<count*.7)return {start,duration,matches:[]};
 const candidates=[],stride=Math.max(.20,dt);
 for(const scale of [.70,.80,.90,1,1.12,1.25,1.40,1.55]){
  const d=duration*scale;
  for(let t=0;t+d<=total;t+=stride){
   if(t<start+duration&&t+d>start)continue;
   sample(target,t,d);let best=-1,shift=0;
   for(let s=0;s<12;s++){let score=0;for(let k=0;k<count;k++)for(let j=0;j<12;j++)score+=query[k*12+j]*target[k*12+(j+s)%12];
    score/=count;if(score>best){best=score;shift=s;}}
   if(best>=.72)candidates.push({t,d,shift:shift>6?shift-12:shift,scale,score:best});
  }
 }
 candidates.sort((a,b)=>b.score-a.score||Math.abs(a.scale-1)-Math.abs(b.scale-1));const matches=[];
 for(const c of candidates){if(matches.some(m=>Math.abs(m.t-c.t)<.7*Math.min(m.d,c.d)))continue;matches.push(c);if(matches.length===5)break;}
 return {start,duration,matches};
}

// Shared acoustic level scale from the same soft masks used for audition.
// V is globally normalized magnitude; ratios cancel that normalization.
// Peak frame RMS proxy within each activity bin preserves attack landmarks;
// local mean-square ratio is diagnostic, not an additive percentage.
function layerLevels(V,W,H,T,hop,groups){
 const n=groups[0].activity.length,step=groups[0].step,owner=new Int32Array(K),sum=new Float64Array(groups.length),mixPeak=new Float64Array(n),mixPower=new Float64Array(n),peaks=groups.map(()=>new Float64Array(n)),powers=groups.map(()=>new Float64Array(n));
 groups.forEach((g,i)=>g.members.forEach(k=>owner[k]=i));
 let ref=0;
 for(let t=0;t<T;t++){
  const b=Math.min(n-1,Math.floor(t*hop/SR/step)),frame=new Float64Array(groups.length);let mix=0;
  for(let f=0;f<F;f++){
   const v=V[f*T+t],p=v*v*(f===0||f===F-1?1:2);if(p<=0)continue;
   mix+=p;sum.fill(0);let den=0;
   for(let k=0;k<K;k++){const q=W[f*K+k]*H[k*T+t];sum[owner[k]]+=q;den+=q;}
   if(den<=EPS)continue;
   for(let g=0;g<groups.length;g++){const m=sum[g]/den;frame[g]+=p*m*m;}
  }
  mixPeak[b]=Math.max(mixPeak[b],mix);mixPower[b]+=mix;ref=Math.max(ref,mix);
  for(let g=0;g<groups.length;g++){peaks[g][b]=Math.max(peaks[g][b],frame[g]);powers[g][b]+=frame[g];}
 }
 for(let i=0;i<groups.length;i++){
  const g=groups[i];g.levelDb=Array.from(peaks[i],p=>+Math.max(-60,10*Math.log10(Math.max(1e-20,p)/Math.max(1e-20,ref))).toFixed(2));
  g.localMixDb=Array.from(powers[i],(p,b)=>+Math.max(-60,10*Math.log10(Math.max(1e-20,p)/Math.max(1e-20,mixPower[b]))).toFixed(2));
 }
}

function discover(x){
 const hop=Math.max(512,Math.ceil(x.length/2600)),T=Math.max(1,Math.ceil(x.length/hop)),V=new Float32Array(F*T),flux=new Float32Array(T),prev=new Float32Array(F);
 const broad={energy:new Float64Array(T),flat:new Float64Array(T),hi:new Float64Array(T),mx:0,step:hop/SR};
 let max=0;
 for(let t=0;t<T;t++){spectrum(x,t*hop);let fl=0,power=0,high=0,log=0,count=0;
  for(let f=0;f<F;f++){let v=Math.hypot(re[f],im[f])/N;if(f===0)v=0;V[f*T+t]=v;max=Math.max(max,v);fl+=Math.max(0,v-prev[f]);prev[f]=v;const p=(v*N)**2;power+=p;if(f>=Math.ceil(2200*N/SR)&&f<=Math.floor(7000*N/SR)){high+=p;log+=Math.log(p+1e-12);count++;}}flux[t]=fl;
  broad.energy[t]=high;broad.flat[t]=Math.exp(log/Math.max(1,count))/(high/Math.max(1,count)+1e-12);broad.hi[t]=high/Math.max(EPS,power);broad.mx=Math.max(broad.mx,high);
  if(t%100===0)progress('Reading spectrogram',20*t/T);
 }
 if(max<1e-7)throw Error('No substantial audio signal found.');
 const scale=1/max;for(let i=0;i<V.length;i++)V[i]*=scale;
 const count=Math.min(TRAIN,T),selected=new Set();
 for(let i=0;i<Math.ceil(count*.8);i++)selected.add(Math.min(T-1,Math.floor(i*T/Math.ceil(count*.8))));
 for(let t of Array.from({length:T},(_,i)=>i).sort((a,b)=>flux[b]-flux[a])){if(selected.size>=count)break;selected.add(t);}
 const times=[...selected].sort((a,b)=>a-b),L=times.length,small=new Float32Array(F*L);
 for(let f=0;f<F;f++)for(let t=0;t<L;t++)small[f*L+t]=V[f*T+times[t]];
 const W=fit(small,L),H=project(V,W,T),{groups,relations,diagnostics}=buildGroups(W,H,T,hop,x.length);
 // A magnitude-model mismatch is evidence of imperfect modeling, not proof
 // of extra instruments. Measure on sampled frames without claiming purity.
 const stride=Math.max(1,Math.floor(T/200)),windowSeconds=Math.max(4,Math.ceil(x.length/SR/75)),windows=Array.from({length:Math.ceil(x.length/SR/windowSeconds)},(_,i)=>({t:i*windowSeconds,frames:0,bands:Array.from({length:3},()=>[0,0,0,0,0])})),totals=Array.from({length:3},()=>[0,0,0,0,0]);
 let err=0,total=0;
 for(let t=0;t<T;t+=stride){const w=windows[Math.min(windows.length-1,Math.floor(t*hop/SR/windowSeconds))];w.frames++;
  for(let f=0;f<F;f++){
   let q=0;for(let k=0;k<K;k++)q+=W[f*K+k]*H[k*T+t];let v=V[f*T+t];err+=Math.abs(v-q);total+=v;
   const hz=f*SR/N,b=hz<180?0:hz<2000?1:2,a=w.bands[b],p=v*v,d=v-q;
   a[0]+=p;a[1]+=d*d;a[2]+=Math.max(0,d)**2;a[3]+=Math.min(0,d)**2;a[4]+=q<=EPS?p:0;
  }
 }
 for(const w of windows)for(let b=0;b<3;b++)for(let i=0;i<5;i++)totals[b][i]+=w.bands[b][i];
 const summarize=a=>a[0]>EPS?[a[0],...a.slice(1).map(v=>v/a[0])].map(v=>+v.toPrecision(5)):[a[0],null,null,null,null];
 diagnostics.modelFit={definition:'Sampled magnitude-model error, NOT discarded waveform or source attribution. Squared magnitude uses globally scaled STFT, not calibrated acoustic power. Ratios can exceed 1. Unsupported means model denominator <= epsilon at analyzed bins; render uses interpolated masks at different frames.',bandHz:[[0,180],[180,2000],[2000,SR/2]],columns:['inputMagnitudeSquared','squaredErrorRatio','underestimateSquaredRatio','overestimateSquaredRatio','unsupportedInputPowerFraction'],sampleStrideFrames:stride,windowSeconds,totals:totals.map(summarize),windows:windows.map(w=>({t:w.t,frames:w.frames,bands:w.bands.map(summarize)}))};
 diagnostics.engineConfig={sampleRate:SR,fftSize:N,window:'Hann',windowSeconds:N/SR,hopSamples:hop,rank:K,trainingFrameLimit:TRAIN,iterations:ITERS,projectionIterations:PROJECT,objective:'generalized KL on globally max-normalized magnitude',trainingSampling:'80% uniform, remainder high spectral flux',projectionBatch:96,linkage:'complete',distance:'max(0, 1 - cosine(feature), registerPenalty)',registerPenalty:'0.2 * max(0, abs(log2(rootA/rootB))-1.5)',threshold:.1000001,featureWeights:{harmonics:1,duty:.5,variation:.5,onsetP90:.5,releaseP90:.5,oneMinusPeriodicity:.5},render:{mask:'selected sum / total modeled magnitude; original mixture phase',hopSamples:512,epsilon:EPS}};
 exposureWindows(W,H,T,hop,groups,x.length);
 layerLevels(V,W,H,T,hop,groups);
 // Reuse the existing spectrogram once; retain only compact chroma and attack cues.
 const meta={frames:T,hopSeconds:hop/SR,trainingFrames:L,rank:K,iterations:ITERS,projectionIterations:PROJECT,groupDistance:.10,relationPairs:relations.length,magnitudeMismatch:err/Math.max(total,EPS),duration:x.length/SR,rate:SR,view:'groups'};
 state={x,W,H,T,hop,groups,broad,nav:navigationProfile(V,T,hop),views:{groups:{groups,relations,diagnostics,meta}},view:'groups',scale};progress('Grouping timbres',100);
 postMessage({kind:'ready',groups,relations,diagnostics,meta});
}

// A second partition of the SAME learned dictionary. No fitting or projection.
// Build lazily, keep only compact group summaries, and retain the original view.
function groupView(mode){
 if(!state)throw Error('Layer analysis is not ready.');
 if(!['groups','factors'].includes(mode))throw Error('Unknown layer view.');
 if(exportJob)throw Error('Finish the current WAV export before changing views.');
 const st=state;
 if(!st.views[mode]){
  const {x,W,H,T,hop,scale}=st,start=Date.now();
  const partition=Array.from({length:K},(_,k)=>[k]),{groups,relations,diagnostics}=buildGroups(W,H,T,hop,x.length,partition),base=st.views.groups;
  for(const g of groups){g.factor=g.members[0];g.parent=base.groups.find(q=>q.members.includes(g.factor)).id;}
  const V=new Float32Array(F*T);
  for(let t=0;t<T;t++){spectrum(x,t*hop);for(let f=1;f<F;f++)V[f*T+t]=Math.fround(Math.hypot(re[f],im[f])/N)*scale;}
  exposureWindows(W,H,T,hop,groups,x.length);layerLevels(V,W,H,T,hop,groups);
  diagnostics.modelFit=base.diagnostics.modelFit;
  diagnostics.engineConfig={...base.diagnostics.engineConfig,activePartition:'singleton factors; original complete-link grouping unchanged'};
  diagnostics.originalGroups=base.groups.map(g=>({id:g.id,members:g.members}));
  diagnostics.originalMerges=base.diagnostics.merges;
  st.views[mode]={groups,relations,diagnostics,meta:{...base.meta,view:mode,relationPairs:relations.length,viewBuildMs:Date.now()-start}};
 }
 const v=st.views[mode];st.groups=v.groups;st.view=mode;return v;
}

function render(id,from,duration,other=false){
 if(!state)throw Error('Layer analysis is not ready.');
 const {x,W,H,T,hop,groups}=state,ids=Array.isArray(id)?id:[id],chosen=groups.filter(q=>ids.includes(q.id));if(!chosen.length)throw Error('Unknown layer.');
 const start=clamp(Math.floor(from*SR),0,Math.max(0,x.length-1)),len=Math.max(1,Math.min(Math.ceil(duration*SR),x.length-start)),out=new Float32Array(len),weight=new Float32Array(len),sel=new Set(chosen.flatMap(g=>g.members)),a=new Float64Array(K),rhop=512;
 // Use the original mixture phase and ratio masks; overlap-add Hann windows.
 // Activations between analyzed frames are linearly interpolated.
 for(let center=Math.floor((start-N/2)/rhop)*rhop;center<start+len+N/2;center+=rhop){
  spectrum(x,center);
  let pos=clamp(center/hop,0,T-1),l=Math.floor(pos),r=Math.min(T-1,l+1),d=pos-l;
  for(let k=0;k<K;k++)a[k]=H[k*T+l]*(1-d)+H[k*T+r]*d;
  for(let f=0;f<F;f++){
   let num=0,den=0;for(let k=0;k<K;k++){let v=W[f*K+k]*a[k];den+=v;if(sel.has(k))num+=v;}
   let mask=den>EPS?clamp(num/den,0,1):0;if(other)mask=1-mask;
   re[f]*=mask;im[f]*=mask;if(f>0&&f<N/2){re[N-f]*=mask;im[N-f]*=mask;}
  }
  fft(true);
  for(let i=0;i<N;i++){let j=center-N/2+i-start;if(j>=0&&j<len){out[j]+=re[i]*win[i];weight[j]+=win[i]**2;}}
 }
 for(let i=0;i<len;i++)out[i]/=Math.max(weight[i],EPS);
 return out;
}
// Rank representative windows by model-estimated layer exposure, not just volume.
 // Compute spectral energy via W^T W; avoids additional FFTs or reconstruction.
function exposureWindows(W,H,T,hop,groups,len){
 const G=new Float64Array(K*K);for(let f=0;f<F;f++)for(let i=0;i<K;i++)for(let j=0;j<K;j++)G[i*K+j]+=W[f*K+i]*W[f*K+j];
 const dt=hop/SR,span=Math.max(1,Math.round(.975/dt)),stride=Math.max(1,Math.round(.128/dt));
 for(const g of groups){
  const sel=new Set(g.members),a=new Float64Array(T+1),b=new Float64Array(T+1);
  for(let t=0;t<T;t++){let aa=0,bb=0;for(let i=0;i<K;i++)for(let j=0;j<K;j++){
    if(sel.has(i)!==sel.has(j))continue;let q=G[i*K+j]*H[i*T+t]*H[j*T+t];if(sel.has(i))aa+=q;else bb+=q;
   }a[t+1]=a[t]+aa;b[t+1]=b[t]+bb;
  }
  const rows=[];let max=0;
  for(let t=0;t<=Math.max(0,T-span);t+=stride){let e=Math.min(T,t+span),x=a[e]-a[t],y=b[e]-b[t];max=Math.max(max,x);rows.push({t:Math.min(t*dt,Math.max(0,len/SR-.975)),energy:x,contrast:x/Math.max(EPS,x+y)});}
  const picks=[];
  for(const q of rows.filter(q=>q.energy>=.25*max&&q.energy>EPS).sort((u,v)=>v.contrast-u.contrast||v.energy-u.energy)){
    if(picks.every(p=>Math.abs(p.t-q.t)>=1.5)){picks.push(q);if(picks.length>=3)break;}
  }
  g.examples=picks.map(q=>({t:q.t,contrast:q.contrast,relativeEnergy:q.energy/Math.max(max,EPS)}));
 }
}
function excerptStarts(g){
 if(g.examples?.length)return g.examples.map(q=>q.t);
 let order=Array.from({length:g.activity.length},(_,i)=>i).sort((a,b)=>g.activity[b]-g.activity[a]),out=[];
 for(let i of order){let t=clamp(i*g.step-.25,0,Math.max(0,state.x.length/SR-.975));if(out.every(q=>Math.abs(q-t)>=1.5)){out.push(t);if(out.length>=3)break;}}
 return out;
}
// On-demand differential listening. Match repeated passages before subtraction;
// the result is acoustic change, never an inferred new instrument.
function comparePassages(a,b,duration=4){
 if(!state)throw Error('Layer analysis is not ready.');
 const x=state.x,hop=256,len=Math.min(Math.floor(duration*SR),x.length-Math.floor(Math.max(a,b)*SR));
 if(len<SR)throw Error('Not enough shared passage duration.');
 const starts=[a,b].map(t=>Math.floor(t*SR)),T=Math.ceil(len/hop)+1;
 function read(start){
  const mag=new Float32Array(T*F),energy=new Float64Array(T);let peak=0;
  for(let t=0;t<T;t++){
   for(let i=0;i<N;i++){const j=t*hop-N/2+i;re[i]=(j>=0&&j<len?x[start+j]||0:0)*win[i];im[i]=0;}fft();
   for(let f=0;f<F;f++){const v=Math.hypot(re[f],im[f]);mag[t*F+f]=v;energy[t]+=v*v;peak=Math.max(peak,v);}
  }
  return {mag,energy,peak};
 }
 const A=read(starts[0]),B=read(starts[1]),amax=Math.max(...A.energy),bmax=Math.max(...B.energy);
 let score=-1,lag=0;
 for(let k=-6;k<=6;k++){
  let sum=0,count=0;
  for(let t=Math.max(0,-k);t<Math.min(T,T-k);t++){
   const u=t+k,aa=A.energy[t],bb=B.energy[u];if(aa<amax*.005||bb<bmax*.005||aa*bb<1e-12)continue;
   let dot=0;for(let f=0;f<F;f++)dot+=A.mag[t*F+f]*B.mag[u*F+f];sum+=dot/Math.sqrt(aa*bb);count++;
  }
  const v=count>=4?sum/count:0;if(v>score+1e-7||Math.abs(v-score)<1e-7&&Math.abs(k)<Math.abs(lag)){score=v;lag=k;}
 }
 const ratios=[];
 for(let t=Math.max(0,-lag);t<Math.min(T,T-lag);t++)for(let f=0;f<F;f++){
  const u=A.mag[t*F+f],v=B.mag[(t+lag)*F+f];if(u>A.peak*.035&&v>1e-8)ratios.push(v/u);
 }
 const gain=ratios.length?clamp(quantile(ratios,.5),.5,2):1;
 function difference(start,reference,offset,scale){
  const out=new Float32Array(len),weight=new Float32Array(len);
  for(let t=0;t<T;t++){
   const center=t*hop,ref=t+offset;
   for(let i=0;i<N;i++){const j=center-N/2+i;re[i]=(j>=0&&j<len?x[start+j]||0:0)*win[i];im[i]=0;}fft();
   for(let f=0;f<F;f++){
    // Do not treat unpaired alignment edges as evidence of a difference.
    const mag=Math.hypot(re[f],im[f]),m=ref>=0&&ref<T?Math.max(0,1-scale*reference.mag[ref*F+f]/Math.max(1e-9,mag)):0;
    re[f]*=m;im[f]*=m;if(f>0&&f<N/2){re[N-f]*=m;im[N-f]*=m;}
   }fft(true);
   for(let i=0;i<N;i++){const j=center-N/2+i;if(j>=0&&j<len){out[j]+=re[i]*win[i];weight[j]+=win[i]**2;}}
  }
  for(let j=0;j<len;j++)out[j]/=Math.max(EPS,weight[j]);
  return out;
 }
 const first=x.slice(starts[0],starts[0]+len),second=x.slice(starts[1],starts[1]+len),moreA=difference(starts[0],B,lag,1/gain),moreB=difference(starts[1],A,-lag,gain);
 const energy=q=>{let v=0;for(const z of q)v+=z*z;return v;};
 return {a,b,duration:len/SR,similarity:score,lagMs:lag*hop/SR*1000,gain,energyA:energy(moreA)/Math.max(EPS,energy(first)),energyB:energy(moreB)/Math.max(EPS,energy(second)),clips:[first,second,moreA,moreB]};
}

// Recomposition uses the learned factor templates and their activations.
// It intentionally exposes a rough note-event approximation, not a score.
function templateNotes(W,k){
 const hz=SR/N,p=new Float64Array(F);let peak=0;
 for(let f=1;f<F;f++){p[f]=W[f*K+k];peak=Math.max(peak,p[f]);}
 const peaks=[];
 for(let f=2;f<F-1;f++)if(p[f]>.035*peak&&p[f]>=p[f-1]&&p[f]>p[f+1]){
  const l=Math.log(Math.max(p[f-1],1e-20)),c=Math.log(Math.max(p[f],1e-20)),r=Math.log(Math.max(p[f+1],1e-20)),d=l-2*c+r;
  peaks.push({hz:(f+(d<0?clamp(.5*(l-r)/d,-.5,.5):0))*hz,amp:p[f],left:p[f]});
 }
 peaks.sort((a,b)=>b.amp-a.amp);peaks.length=Math.min(peaks.length,48);
 const total=peaks.reduce((s,p)=>s+p.amp*p.amp,0),notes=[];
 for(let pass=0;pass<4;pass++){
  const roots=[];for(const p of peaks.slice(0,20))if(p.left>=.06*peak)for(let h=1;h<=4;h++){
   const root=p.hz/h;if(root>=32&&root<=2100)roots.push(root);
  }
  let best=null;
  for(const root of roots){
   let score=0,fund=0,count=0,parts=[],power=0;
   for(const p of peaks){if(p.left<.06*peak)continue;const h=Math.max(1,Math.round(p.hz/root)),err=Math.abs(p.hz-h*root);
    if(h>16||err>Math.max(hz,p.hz*.02))continue;
    if(h===1)fund=Math.max(fund,p.left);count++;parts.push(p);score+=p.left*p.left/Math.sqrt(h);power+=p.left*p.left;
   }
   // Conservative: avoid inventing a subharmonic from several chord notes.
   if(fund<.08*peak)continue;
   if(power<Math.max(total*.055,peak*peak*.06))continue;
   if(!best||score>best.score)best={root,score,parts,power,fund};
  }
  if(!best)break;
  const midi=Math.round(69+12*Math.log2(best.root/440));
  if(midi>=24&&midi<=96&&!notes.some(n=>n.midi===midi))notes.push({midi,weight:Math.sqrt(best.power),hz:best.root});
  for(const p of best.parts)p.left=0;
 }
 const explained=total?notes.reduce((s,n)=>s+n.weight*n.weight,0)/total:0;
 let spectralTotal=0,spectralPeak=0;
 for(let f=1;f<F;f++){spectralTotal+=p[f]*p[f];spectralPeak=Math.max(spectralPeak,p[f]*p[f]);}
 const tonal=explained*(total/Math.max(EPS,spectralTotal));
 return {notes,tonal:clamp(tonal,0,1),concentration:spectralPeak/Math.max(EPS,spectralTotal)};
}
function inferPalette(g,fp,templates){
 let h=new Float64Array(12),tonal=0,weight=0,attack=0;
 for(let k of g.members){const p=fp[k],w=p.a.reduce((s,v)=>s+v,0);weight+=w;tonal+=templates[k].tonal*w;attack+=p.feature[14]*w;for(let i=0;i<12;i++)h[i]+=p.feature[i]*w;}
 for(let i=0;i<12;i++)h[i]/=Math.max(EPS,weight);
 tonal/=Math.max(EPS,weight);attack/=Math.max(EPS,weight);
 const patterns={sine:[1,0,0,0,0,0,0,0,0,0,0,0],triangle:Array.from({length:12},(_,i)=>i%2===0?1/(i+1)**2:0),pulse:Array.from({length:12},(_,i)=>i%2===0?1/(i+1):0),saw:Array.from({length:12},(_,i)=>1/(i+1))};
 let match='triangle',score=-1;for(const [name,v] of Object.entries(patterns)){const c=cosine(h,v);if(c>score){match=name;score=c;}}
 return {match,similarity:Math.max(0,score),tonal,attack,harmonics:Array.from(h)};
}
// Optional observed-layer recipe. Persistent components need not be one physical source.
function learnedRecipe(g,W,templates){
 const observations=[];
 for(const k of g.members){
  const notes=templates[k].notes.slice().sort((a,b)=>b.weight-a.weight),first=notes[0];
  if(!first||templates[k].tonal<.13||notes[1]&&first.weight<1.8*notes[1].weight)continue;
  const peaks=[],p=Float64Array.from({length:F},(_,f)=>W[f*K+k]);let max=0;
  for(let v of p)max=Math.max(max,v);if(max<EPS)continue;
  for(let f=2;f<F-1;f++)if(p[f]>.07*max&&p[f]>=p[f-1]&&p[f]>p[f+1]){
   const l=Math.log(Math.max(p[f-1],1e-20)),c=Math.log(Math.max(p[f],1e-20)),r=Math.log(Math.max(p[f+1],1e-20)),d=l-2*c+r;
   const ratio=(f+(d<0?clamp(.5*(l-r)/d,-.5,.5):0))*SR/N/first.hz;
   if(ratio>=.25&&ratio<=24)peaks.push([ratio,p[f]/max]);
  }
  peaks.sort((a,b)=>b[1]-a[1]);if(peaks.length)observations.push({midi:first.midi,peaks:peaks.slice(0,16)});
 }
 if(!observations.length)return null;
 // One observation per distinct pitch, so repeated templates cannot manufacture corroboration.
 const distinct=new Map();for(const o of observations)if(!distinct.has(o.midi))distinct.set(o.midi,o);
 const data=[...distinct.values()],clusters=[];
 for(const [i,o] of data.entries())for(const [r,a] of o.peaks){
  const possible=clusters.filter(c=>!c.seen.has(i)&&Math.abs(c.r-r)<=Math.max(.045,.025*r)).sort((x,y)=>Math.abs(x.r-r)-Math.abs(y.r-r));
  const c=possible[0];if(c){c.values.push([r,a]);c.seen.add(i);c.r=quantile(c.values.map(v=>v[0]),.5);}
  else clusters.push({r,values:[[r,a]],seen:new Set([i])});
 }
 const required=data.length===1?1:Math.max(2,Math.ceil(data.length*.5));
 let parts=clusters.filter(c=>c.seen.size>=required).map(c=>[c.r,quantile(c.values.map(v=>v[1]),.5)*c.seen.size/data.length]).sort((a,b)=>b[1]-a[1]).slice(0,16);
 if(!parts.length)return null;
 const max=parts[0][1];parts=parts.map(([r,a])=>[+r.toFixed(4),+(a/max).toFixed(4)]).sort((a,b)=>a[0]-b[0]);
 return {kind:'partials',partials:parts,observations:data.length,sourcePitches:data.map(o=>o.midi),method:'pitch-relative spectral peaks; may represent coupled sounds'};
}
function noteEvents(series,dt,start,stop){
 const out=[];let top=0;for(const a of series)for(let v of a)top=Math.max(top,v);
 if(top<EPS)return out;
 for(let n=0;n<series.length;n++){const a=series[n];let mx=0;for(let v of a)mx=Math.max(mx,v);if(mx<top*.15)continue;
  const on=Math.max(mx*.30,top*.15),off=on*.55;let begin=-1,peak=0,last=0;
  function close(t){if(begin<0)return;const x=Math.max(start,(begin-.5)*dt),y=Math.min(stop,(t-.5)*dt);if(y-x>=Math.max(.085,dt*1.35)){
   // Activation-derived held-note envelope, not independently recovered ADSR.
   const contour=Array.from({length:12},(_,i)=>{const pos=clamp((x+(y-x)*i/11)/dt,0,a.length-1),j=Math.floor(pos),k=Math.min(a.length-1,j+1);return (a[j]*(1-(pos-j))+a[k]*(pos-j))/Math.max(EPS,peak);}).map(v=>+clamp(v,0,1).toFixed(3));
   out.push({midi:n+24,t:x,d:y-x,velocity:clamp(Math.round(40+50*Math.sqrt(peak/top)),25,100),contour});
  }begin=-1;peak=0;}
  for(let t=0;t<=a.length;t++){const v=t<a.length?a[t]:0;
   if(t*dt<start-dt||t*dt>stop+dt){if(begin>=0)close(t);continue;}
   if(begin<0&&v>=on){begin=t;peak=v;last=v;}
   else if(begin>=0){if(v<off||t===a.length){close(t);}else if(t-begin>=3&&last<peak*.35&&v>last*2.2&&v>=on){close(t);begin=t;peak=v;}else peak=Math.max(peak,v);}
   last=v;
  }
 }
 return out.sort((a,b)=>a.t-b.t||a.midi-b.midi);
}
function transcribe(){
 if(!state)throw Error('Layer analysis is not ready.');
 const {W,H,T,hop,groups,x}=state,dt=hop/SR,duration=x.length/SR;
 const fp=Array.from({length:K},(_,k)=>fingerprint(W,H,T,k,hop)),templates=Array.from({length:K},(_,k)=>templateNotes(W,k));
 const tracks=[];
 for(const g of groups){
  const series=Array.from({length:73},()=>new Float32Array(T)),noise=new Float32Array(T);
  for(const k of g.members){const p=templates[k];if(p.tonal<.13||!p.notes.length){for(let t=0;t<T;t++)noise[t]+=fp[k].a[t];continue;}
   for(const n of p.notes)for(let t=0;t<T;t++)series[n.midi-24][t]+=n.weight*H[k*T+t];
  }
  const events=noteEvents(series,dt,0,duration),palette=inferPalette(g,fp,templates);
  let max=0;for(let v of noise)max=Math.max(max,v);
  // No invented pitches for diffuse spectral factors: only distinct transients.
  const hits=[];let last=-Infinity;
  if(max>EPS){for(let t=1;t<T;t++){const rise=(noise[t]-noise[t-1])/max;if(rise>.20&&noise[t]>=max*.18&&t*dt-last>=.12){hits.push({midi:42,t:t*dt,d:.085,velocity:clamp(Math.round(45+42*Math.sqrt(noise[t]/max)),30,90),noise:true});last=t*dt;}}}
  tracks.push({id:g.id,events:[...events,...hits].sort((a,b)=>a.t-b.t),palette,recipe:learnedRecipe(g,W,templates),templates:g.members.map(k=>({factor:k,...templates[k]})),pitchEvents:events.length,noiseEvents:hits.length});
 }
 // Supplement missing unpitched activity using measured broadband novelty.
 // It is a separate unassigned cue, never evidence of a particular instrument.
 const q=state.broad,existing=tracks.flatMap(t=>t.events.filter(e=>e.noise)),hits=[];
 if(q&&q.mx>EPS){const {energy,flat,hi,mx,step}=q;let last=-Infinity;
  for(let t=1;t<energy.length-1;t++){
   if(energy[t]<energy[t-1]||energy[t]<energy[t+1]||energy[t]<mx*.04||flat[t]<.16||hi[t]<.04||t*step-last<.12)continue;
   let prev=0;for(let j=Math.max(0,t-4);j<t-1;j++)prev=Math.max(prev,energy[j]);
   if(energy[t]<prev*2.4+mx*.015)continue;
   const time=Math.max(0,t*step-.025);if(existing.some(e=>Math.abs(e.t-time)<.12))continue;
   hits.push({midi:42,t:time,d:.085,velocity:clamp(Math.round(42+45*Math.sqrt(energy[t]/Math.max(EPS,mx))),35,90),noise:true});last=time;
  }
 }
 if(hits.length)tracks.push({id:-1,events:hits,palette:{match:'noise',harmonics:[],tonal:0},templates:[],pitchEvents:0,noiseEvents:hits.length,unassigned:true});
 return {duration,dt,tracks,method:'factor-template harmonic peaks + activation events; optional broadband transient cues'};
}


// Link independently detected global note events to acoustic candidates. Measure
// ratio-masked raw mixture energy, rather than using the factor's inferred notes
// as corroboration. This is approximate ownership, not instrument identification.
function linkNotes(events){
 if(!state)throw Error('Layer analysis is not ready.');
 const native=transcribe(),{x,W,H,T,hop,groups}=state,G=groups.length,dt=.02,step=320;
 if(!G)throw Error('No acoustic candidates.');
 if(!Array.isArray(events))throw Error('Missing global note events.');
 const duration=x.length/SR,by=groups.map(g=>({...native.tracks.find(t=>t.id===g.id),events:[],pitchEvents:0,noiseEvents:0}));
 for(const tr of by){tr.events=(native.tracks.find(t=>t.id===tr.id)?.events||[]).filter(e=>e.noise);tr.noiseEvents=tr.events.length;}
 const misc=native.tracks.filter(t=>t.id===-1),unassigned=[],frames=new Map(),weights=new Float64Array(K),a=new Float64Array(G),owner=new Int16Array(K);
 groups.forEach((g,i)=>g.members.forEach(k=>owner[k]=i));
 // One FFT per sampled frame, computed lazily and reused across simultaneous notes.
 // Chronological traversal plus a bounded ~2 MB cache keeps memory predictable.
 function frame(q){
  let v=frames.get(q);if(v)return v;
  spectrum(x,q*step);v=new Float32Array(F);
  for(let f=1;f<F;f++)v[f]=re[f]**2+im[f]**2;
  if(frames.size>=512)frames.delete(frames.keys().next().value);
  frames.set(q,v);return v;
 }
 function bandEnergy(q,bands,out){
  const v=frame(q),pos=clamp(q*step/hop,0,T-1),l=Math.floor(pos),r=Math.min(T-1,l+1),d=pos-l;
  for(let k=0;k<K;k++)weights[k]=H[k*T+l]*(1-d)+H[k*T+r]*d;
  for(let h=0;h<bands.length;h++){const [lo,hi]=bands[h],w=1/Math.sqrt(h+1);
   for(let f=lo;f<=hi;f++){
    a.fill(0);let total=0;for(let k=0;k<K;k++){const m=W[f*K+k]*weights[k];a[owner[k]]+=m;total+=m;}
    if(total<=EPS)continue;
    for(let g=0;g<G;g++)out[g*6+h]+=w*v[f]*(a[g]/total)**2;
   }
  }
 }
 function measure(start,end,bands){
  const out=new Float64Array(G*6);let count=0;
  for(let q=Math.max(0,Math.ceil(start/dt));q<Math.min(Math.ceil(duration/dt),Math.ceil(end/dt));q++){bandEnergy(q,bands,out);count++;}
  if(count)for(let j=0;j<out.length;j++)out[j]/=count;
  return out;
 }
 const clean=events.filter(e=>Number.isInteger(e.midi)&&e.midi>=0&&e.midi<=127&&Number.isFinite(e.t)&&Number.isFinite(e.d)&&e.t>=0&&e.t<duration&&e.d>0).map(e=>({midi:e.midi,t:e.t,d:Math.min(e.d,duration-e.t),velocity:clamp(Math.round(Number(e.velocity)||64),1,127)})).sort((a,b)=>a.midi-b.midi||a.t-b.t);
 // Match the benchmark's 50ms global deduplication; never copy one candidate to several layers.
 const notes=[];for(const e of clean){const p=notes[notes.length-1];if(p&&p.midi===e.midi&&e.t-p.t<=.05){if(e.d>p.d)notes[notes.length-1]=e;}else notes.push(e);}
 notes.sort((a,b)=>a.t-b.t||a.midi-b.midi);
 for(const e of notes){
  const hz=440*2**((e.midi-69)/12),bands=[];
  for(let h=1;h<=6;h++){const f=hz*h,bw=Math.max(6,.018*f),lo=Math.max(1,Math.ceil((f-bw)*N/SR)),hi=Math.min(F-1,Math.floor((f+bw)*N/SR));bands.push([lo,hi]);}
  const post=measure(e.t+.03,e.t+Math.min(.24,Math.max(.10,e.d)),bands),pre=measure(e.t-.18,e.t-.035,bands);
  let best=-1,score=0,fallback=-1,energy=0;
  for(let g=0;g<G;g++){let p=0,v=0;for(let h=0;h<6;h++){const i=g*6+h;p+=post[i];v+=Math.max(0,post[i]-pre[i]);}if(v>score){score=v;best=g;}if(p>energy){energy=p;fallback=g;}}
  if(best<0)best=fallback;
  if(best<0)unassigned.push(e);else{by[best].events.push(e);by[best].pitchEvents++;}
 }
 for(const tr of by)tr.events.sort((a,b)=>a.t-b.t||a.midi-b.midi);
 if(unassigned.length)misc.push({id:-2,events:unassigned,pitchEvents:unassigned.length,noiseEvents:0,palette:{harmonics:[1,.29,.14,.08]},unassigned:true});
 return {...native,tracks:[...by,...misc],linked:{input:events.length,unique:notes.length,assigned:notes.length-unassigned.length,unassigned:unassigned.length,view:state.view,stepMs:20},method:'global note candidates + local ratio-masked harmonic onset evidence; approximate ownership'};
}

// Render note events through a small, replaceable palette, not an audio-to-audio model.
function synthesize(tracks,from,duration){
 const len=Math.max(1,Math.ceil(Math.min(300,duration)*SR)),out=new Float32Array(len),end=from+len/SR,cache=new Map(),SIZE=2048;
 function table(p,m){
  const key=p.id+':'+m;if(cache.has(key))return cache.get(key);
  const a=new Float32Array(SIZE),hz=440*2**((m-69)/12);
  for(let i=0;i<SIZE;i++){let v=0;for(let k=0;k<p.harmonics.length;k++)if(hz*(k+1)<SR*.47)v+=p.harmonics[k]*Math.sin(2*Math.PI*(k+1)*i/SIZE);a[i]=v;}
  let peak=0;for(let v of a)peak=Math.max(peak,Math.abs(v));for(let i=0;i<SIZE;i++)a[i]/=Math.max(peak,EPS);cache.set(key,a);return a;
 }
 let count=0,seed=123456789;
 const mixScale=.55/Math.sqrt(Math.max(1,tracks.length));
 for(const tr of tracks)for(const e of tr.events){
  const p=e.noise?tr.noise:tr.patch;if(!p)continue;
  const noteEnd=e.t+e.d,tail=Math.max(.005,p.release);
  if(noteEnd+tail<=from||e.t>=end)continue;
  const a=Math.max(0,Math.floor((e.t-from)*SR)),b=Math.min(len,Math.ceil((noteEnd+tail-from)*SR));
  const hz=440*2**((e.midi-69)/12),vol=(e.velocity/127)*mixScale*(tr.gain??1),tab=p.kind==='tone'?table(p,e.midi):null;
  const att=Math.max(.002,p.attack),dec=Math.max(.005,p.decay),sustain=p.sustain;
  const contour=tr.preserveEnvelope&&!e.noise&&e.contour?.length>1?e.contour:null;
  function envelope(t){
   if(!contour)return t<att?t/att:sustain+(1-sustain)*Math.exp(-3*(t-att)/dec);
   const q=clamp(t/Math.max(.001,e.d),0,1)*(contour.length-1),j=Math.floor(q),v=contour[j]*(1-(q-j))+contour[Math.min(j+1,contour.length-1)]*(q-j);
   return v*Math.min(1,t/.005);
  }
  // General partial synthesis, including subharmonics and inharmonic ratios.
  const phase=p.kind==='partials'?(p.partials||[]).filter(([r,v])=>r>0&&r*hz<SR*.47&&Number.isFinite(v)).map(([r,v])=>{
   const omega=2*Math.PI*r*hz/SR,t0=Math.max(0,from+a/SR-e.t),angle=2*Math.PI*r*hz*t0;
   return {a:v,s:Math.sin(angle),c:Math.cos(angle),ds:Math.sin(omega),dc:Math.cos(omega)};
  }):null;
  const partialNorm=phase?Math.max(EPS,phase.reduce((s,q)=>s+Math.abs(q.a),0)):1;
  const held=envelope(e.d);
  for(let i=a;i<b;i++){
   const t=from+i/SR-e.t;if(t<0)continue;
   const env=t<e.d?envelope(t):held*Math.max(0,1-(t-e.d)/tail);
   let v=0;
   if(p.kind==='noise'){seed=(Math.imul(seed,1664525)+1013904223)>>>0;v=seed/2147483648-1;}
   else if(phase){for(const q of phase){v+=q.a*q.s;const s=q.s*q.dc+q.c*q.ds;q.c=q.c*q.dc-q.s*q.ds;q.s=s;}v/=partialNorm;}
   else if(p.kind==='bell'){let norm=0;for(const [ratio,amp] of p.partials||[]){if(hz*ratio<SR*.47){v+=amp*Math.sin(2*Math.PI*hz*ratio*t)*Math.exp(-t*ratio*.9);norm+=Math.abs(amp);}}v/=Math.max(1,norm);}
   else{const q=(t*hz%1)*SIZE,j=Math.floor(q);v=tab[j]*(1-(q-j))+tab[(j+1)%SIZE]*(q-j);}
   out[i]+=v*env*vol;
  }count++;
 }
 let peak=0;for(let v of out)peak=Math.max(peak,Math.abs(v));const gain=Math.min(1,.90/Math.max(EPS,peak));if(gain<1)for(let i=0;i<len;i++)out[i]*=gain;
 return {samples:out,count};
}

// Full-length, unnormalized export of the same acoustic mask used for audition.
// Yield between chunks so a queued seek or listening request can run.
let exportJob=null;
function exportLayer(m){
 if(!state)throw Error('Layer analysis is not ready.');
 if(exportJob)throw Error('Another layer export is in progress.');
 const source=state,ids=Array.isArray(m.ids)?m.ids:[m.id],job={request:m.request,id:m.id,ids,offset:0,pcm:new Float32Array(source.x.length)};
 if(!ids.length||ids.some(id=>!source.groups.some(g=>g.id===id)))throw Error('Unknown layer.');
 exportJob=job;
 function step(){
  if(exportJob!==job)return;
  try{
   if(state!==source)throw Error('Recording changed during export.');
   const n=Math.min(SR*8,job.pcm.length-job.offset),from=(job.offset+.000001)/SR;
   const clip=render(job.ids,from,n/SR);
   if(clip.length<n)throw Error('Incomplete export segment');
   job.pcm.set(clip.subarray(0,n),job.offset);job.offset+=n;
   if(job.offset<job.pcm.length){postMessage({kind:'layerExportProgress',request:job.request,pct:Math.floor(job.offset/job.pcm.length*100)});setTimeout(step,0);}
   else{exportJob=null;postMessage({kind:'layerExport',request:job.request,id:job.id,sampleRate:SR,samples:job.pcm},[job.pcm.buffer]);}
  }catch(e){exportJob=null;postMessage({kind:'error',operation:'layerExport',request:job.request,message:String(e.message||e)});}
 }
 step();
}

onmessage=e=>{
 const m=e.data;
 try{
  if(m.kind==='analyze'){exportJob=null;state=null;discover(m.samples);}
  else if(m.kind==='groupView'){postMessage({kind:'groupView',request:m.request,mode:m.mode,...groupView(m.mode)});}
  else if(m.kind==='layerExport'){exportLayer(m);}
  else if(m.kind==='preview'){
   const samples=render(m.ids||m.id,m.start,m.duration,m.other),offset=clamp(Math.floor(m.start*SR),0,state.x.length-1);let energy=0,mixEnergy=0,peak=0;
   for(let i=0;i<samples.length;i++){energy+=samples[i]**2;mixEnergy+=(state.x[offset+i]||0)**2;peak=Math.max(peak,Math.abs(samples[i]));}
   postMessage({kind:'preview',request:m.request,id:m.id,ids:m.ids||[m.id],start:m.start,other:m.other,samples,rms:Math.sqrt(energy/samples.length),mixRms:Math.sqrt(mixEnergy/samples.length),peak},[samples.buffer]);
  }
  else if(m.kind==='navigation'||m.kind==='phrases'){
   if(!state)throw Error('Layer analysis is not ready.');
   if(m.kind==='navigation')postMessage({kind:'navigation',request:m.request,attacks:state.nav.attacks,dt:state.nav.dt});
   else postMessage({kind:'phrases',request:m.request,...phraseMatches(state.nav,m.start,4)});
  }
  else if(m.kind==='notes'){postMessage({kind:'notes',request:m.request,...transcribe()});}
  else if(m.kind==='linkedNotes'){postMessage({kind:'linkedNotes',request:m.request,...linkNotes(m.events)});}
  else if(m.kind==='paletteSample'){const p=synthesize(m.tracks,0,1.5);postMessage({kind:'paletteSample',request:m.request,samples:p.samples},[p.samples.buffer]);}
  else if(m.kind==='synthesize'){const p=synthesize(m.tracks,m.start,m.duration);postMessage({kind:'synthesize',request:m.request,start:m.start,count:p.count,samples:p.samples},[p.samples.buffer]);}
  else if(m.kind==='recReference'){if(!state)throw Error('Layer analysis is not ready.');const samples=m.id===null?state.x.slice(Math.floor(m.start*SR),Math.ceil((m.start+m.duration)*SR)):render(m.id,m.start,m.duration);postMessage({kind:'synthesize',reference:true,request:m.request,start:m.start,samples},[samples.buffer]);}
  else if(m.kind==='compare'){const c=comparePassages(m.a,m.b,m.duration);postMessage({kind:'compare',request:m.request,...c},c.clips.map(q=>q.buffer));}
  else if(m.kind==='labels'){
   if(!state)throw Error('Layer analysis is not ready.');
   const clips=[],transfer=[];
   for(let g of state.groups){
    for(let t of excerptStarts(g)){const raw=render(g.id,t,.975),samples=new Float32Array(15600);samples.set(raw.subarray(0,15600));clips.push({id:g.id,t,samples});transfer.push(samples.buffer);}
   }
   postMessage({kind:'labels',request:m.request,clips},transfer);
  }
 }catch(error){postMessage({kind:'error',operation:m.kind,request:m.request,message:String(error.message||error)});}
};
