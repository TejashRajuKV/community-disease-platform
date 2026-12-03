const router = require('express').Router();
const { prisma } = require('../prismaClient');
const { authMiddleware } = require('../middleware/authMiddleware');
router.use(authMiddleware);
const lead = u => ['admin','district_officer'].includes(u.role);
const note = v => typeof v === 'string' && v.trim().length > 0 && v.length <= 2000;
const date = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v;
const wrap = fn => async (req,res) => { try { await fn(req,res); } catch(e) { res.status(500).json({message:'Surveillance request failed'}); } };
router.get('/investigations',wrap(async(req,res)=>{
 const alerts=await prisma.alert.findMany({include:{village:true},orderBy:{generatedAt:'desc'},take:200});
 const events=await prisma.investigationEvent.findMany({where:{alertId:{in:alerts.map(a=>a.id)}},orderBy:{createdAt:'asc'}});
 res.json(alerts.map(a=>{const history=events.filter(e=>e.alertId===a.id);return {...a,history,verification:history.filter(e=>['verified','discarded','closed'].includes(e.action)).at(-1)?.action||'suspected'};}));
}));
router.post('/investigations/:id',wrap(async(req,res)=>{
 const {action, note: evidence}=req.body||{};
 if(!['evidence','verified','discarded','closed'].includes(action)||!note(evidence))return res.status(400).json({message:'Action and evidence required'});
 if(action!=='evidence'&&!lead(req.user))return res.status(403).json({message:'District approval required'});
 const alert=await prisma.alert.findUnique({where:{id:req.params.id}});
 if(!alert)return res.status(404).json({message:'Alert not found'});
 const history=await prisma.investigationEvent.findMany({where:{alertId:alert.id},orderBy:{createdAt:'asc'}});
 const state=history.filter(e=>['verified','discarded','closed'].includes(e.action)).at(-1)?.action||'suspected';
 if((action==='closed'&&state!=='verified')||(['verified','discarded'].includes(action)&&state!=='suspected')||(action==='verified'&&!history.some(e=>e.action==='evidence')))return res.status(409).json({message:'Invalid transition or missing investigation evidence'});
 const event=await prisma.$transaction(async tx=>{
 const event=await tx.investigationEvent.create({data:{alertId:alert.id,actorId:req.user.id,action,note:evidence.trim()}});
 if(['closed','discarded'].includes(action))await tx.alert.update({where:{id:alert.id},data:{status:'resolved',resolvedNote:evidence.trim(),publicAdvisory:null,publicAdvisoryAs:null,publishedAt:null}});
 return event;
 },{isolationLevel:'Serializable'});
 res.status(201).json(event);
}));
router.get('/water',wrap(async(req,res)=>{
 const sources=await prisma.waterSource.findMany({include:{village:true,waterTests:{orderBy:{testDate:'desc'},take:30}}});
 const samples=await prisma.waterSample.findMany({orderBy:{collectedAt:'desc'}});
 res.json(sources.map(s=>({...s,samples:samples.filter(x=>x.sourceId===s.id)})));
}));
router.post('/water/:id/samples',wrap(async(req,res)=>{
 const {collectedAt,method}=req.body||{};
 if(!date(collectedAt)||Date.parse(collectedAt)>Date.now()||!note(method))return res.status(400).json({message:'Valid collection date and method required'});
 if(!await prisma.waterSource.findUnique({where:{id:req.params.id}}))return res.status(404).json({message:'Source not found'});
 res.status(201).json(await prisma.waterSample.create({data:{sourceId:req.params.id,collectorId:req.user.id,collectedAt:new Date(collectedAt),method:method.trim()}}));
}));
router.patch('/samples/:id',wrap(async(req,res)=>{
 if(!lead(req.user))return res.status(403).json({message:'District approval required'});
 const {result,labReference,resultNote,retestDue}=req.body||{};
 if(!['acceptable','unsafe','inconclusive'].includes(result)||!note(labReference)||!note(resultNote)||(result!=='acceptable'&&(!date(retestDue)||Date.parse(retestDue)<Date.now()-86400000)))return res.status(400).json({message:'Lab reference, result evidence and retest date required'});
 const sample=await prisma.waterSample.findUnique({where:{id:req.params.id}});
 if(!sample)return res.status(404).json({message:'Sample not found'});
 const source=await prisma.waterSource.findUnique({where:{id:sample.sourceId}});
 if(!source)return res.status(404).json({message:'Source not found'});
 const saved=await prisma.$transaction(async tx=>{
 const updated=await tx.waterSample.update({where:{id:sample.id,result:'pending'},data:{result,labReference,resultNote,reviewedBy:req.user.id,retestDue:result==='acceptable'?null:new Date(retestDue)}});
 if(result==='unsafe')await tx.alert.create({data:{villageId:source.villageId,severity:'red',reasonSummary:'Unsafe laboratory sample: '+sample.id}});
 return updated;
 });
 res.json(saved);
}));
router.get('/analytics',wrap(async(req,res)=>{
 const villages=await prisma.village.findMany();
 const reports=await prisma.symptomReport.findMany({where:{reportDate:{gte:new Date(Date.now()-85*86400000)}}});
 const rows=require('../surveillanceAnalytics').summarize(villages,reports);
 res.json(rows);
}));
module.exports=router;
