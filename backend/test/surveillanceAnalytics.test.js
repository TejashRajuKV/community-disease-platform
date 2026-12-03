const test=require('node:test');
const assert=require('node:assert/strict');
const {summarize,screening}=require('../src/surveillanceAnalytics');
test('missing weeks do not become zero forecasts',()=>assert.equal(screening(Array(12).fill(null)).status,'insufficient'));
test('constant series has zero forecast error',()=>{const r=screening(Array(12).fill(7));assert.equal(r.forecast,7);assert.equal(r.mae,0);assert.equal(r.baselineMae,0);});
test('missing village is distinct from explicit zero',()=>{const now=new Date('2026-12-03T12:00:00Z');const rows=summarize([{id:'a'},{id:'b'}],[{villageId:'b',reportDate:now.toISOString().slice(0,10),createdAt:now,householdsAffected:0}],now);assert.equal(rows[0].coverage,'missing');assert.equal(rows[1].coverage,'nil');});
