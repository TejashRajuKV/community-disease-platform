const DAY=86400000;
const symptoms=['diarrheaCount','vomitingCount','feverCount','jaundiceCount'];
const total=r=>symptoms.reduce((s,k)=>s+(r[k]||0),0);
const day=v=>new Date(v).toISOString().slice(0,10);
function screening(series){
 if(series.length<12||series.some(x=>x===null))return {status:'insufficient',forecast:null};
 const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
 const predict=(a)=>mean(a.slice(-4));
 let errors=[],baseline=[],signals=0;
 for(let i=4;i<series.length;i++){const p=predict(series.slice(0,i));errors.push(Math.abs(series[i]-p));baseline.push(Math.abs(series[i]-series[i-1]));}
 const recent=series.slice(-8,-1),avg=mean(recent),sd=Math.sqrt(mean(recent.map(x=>(x-avg)**2)));
 const threshold=avg+Math.max(3,3*sd);
 return {status:'experimental',forecast:predict(series),baselineForecast:series.at(-1),mae:mean(errors),baselineMae:mean(baseline),evaluationWeeks:errors.length,signal:series.at(-1)>threshold,threshold,falseAlarms:null,missedEvents:null,warning:'Symptom observations, not unique cases. No verified outcome labels for false alarm evaluation.'};
}
function summarize(villages,reports,now=new Date()){
 const end=new Date(day(now)+'T00:00:00Z');
 const start=new Date(end.getTime()-6*DAY);
 return villages.map(v=>{
 const rows=reports.filter(r=>r.villageId===v.id&&new Date(r.reportDate)<=end);
 const current=rows.filter(r=>new Date(r.reportDate)>=start);
 const previous=rows.filter(r=>new Date(r.reportDate)>=new Date(start.getTime()-7*DAY)&&new Date(r.reportDate)<start);
 const seen=new Set();let duplicates=0;
 for(const r of current){const key=JSON.stringify([day(r.reportDate),r.sourceType,...symptoms.map(k=>r[k]),r.householdsAffected]);if(seen.has(key))duplicates++;seen.add(key);}
 const weeks=Array.from({length:12},(_,i)=>{const a=new Date(start.getTime()-(11-i)*7*DAY),z=new Date(a.getTime()+7*DAY);const group=rows.filter(r=>new Date(r.reportDate)>=a&&new Date(r.reportDate)<z);return group.length?group.reduce((s,r)=>s+total(r),0):null;});
 return {id:v.id,name:v.name,district:v.district,latitude:v.latitude,longitude:v.longitude,reportCount:current.length,reportDays:new Set(current.map(r=>day(r.reportDate))).size,coverage:!current.length?'missing':current.every(r=>total(r)===0&&r.householdsAffected===0)?'nil':'reported',possibleDuplicates:duplicates,lateReports:current.filter(r=>new Date(r.createdAt)-new Date(r.reportDate)>2*DAY).length,currentObservations:current.length?current.reduce((s,r)=>s+total(r),0):null,previousObservations:previous.length?previous.reduce((s,r)=>s+total(r),0):null,weeks,earlyWarning:screening(weeks)};
 });
}
function clusters(rows,radiusKm=10){
 const valid=rows.filter(r=>Number.isFinite(r.latitude)&&Number.isFinite(r.longitude)&&Math.abs(r.latitude)<=90&&Math.abs(r.longitude)<=180&&r.earlyWarning?.signal&&r.currentObservations>=5);
 const rad=x=>x*Math.PI/180;
 const distance=(a,b)=>{const h=Math.sin(rad(b.latitude-a.latitude)/2)**2+Math.cos(rad(a.latitude))*Math.cos(rad(b.latitude))*Math.sin(rad(b.longitude-a.longitude)/2)**2;return 6371*2*Math.asin(Math.sqrt(Math.min(1,h)));};
 const remaining=new Set(valid),groups=[];
 while(remaining.size){const first=remaining.values().next().value;remaining.delete(first);const group=[first];for(let i=0;i<group.length;i++){for(const next of remaining){if(distance(group[i],next)<=radiusKm){remaining.delete(next);group.push(next);}}}if(group.length>=2)groups.push({villageIds:group.map(x=>x.id),districts:[...new Set(group.map(x=>x.district))],radiusKm});}
 return groups;
}
function evaluateSignals(records){
 let tp=0,fp=0,tn=0,fn=0;
 for(const r of records){if(typeof r.signal!=='boolean'||typeof r.confirmed!=='boolean')continue;if(r.signal){if(r.confirmed)tp++;else fp++;}else{if(r.confirmed)fn++;else tn++;}}
 return {tp,fp,tn,fn,n:tp+fp+tn+fn,sensitivity:tp+fn?tp/(tp+fn):null,falseAlarmRate:fp+tn?fp/(fp+tn):null,precision:tp+fp?tp/(tp+fp):null};
}
module.exports={summarize,screening,clusters,evaluateSignals};
