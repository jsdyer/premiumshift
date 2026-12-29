import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const load=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8');
const logic=vm.createContext({});
vm.runInContext(load('web/market.js'),logic);
const reports=JSON.parse(load('market.json'));

test('each annual change uses the two premiums in one report',()=>{
  const edition=reports.find(e=>e.report===2026);
  const {before,after,change,percent}=logic.annualChange(edition);
  assert.deepEqual([before,after,change,percent.toFixed(1)],[1751,1903,152,'8.7']);
  assert.equal(logic.annualChange(reports.find(e=>e.report===2025)).change,91);
  for(const amounts of [{2023:1,2025:2},{2023:0,2024:1},{2025:1},{2024:2,2025:'1'}]){
    assert.throws(()=>logic.annualChange({amounts}),/consecutive/);
  }
});
test('same-year differences keep every label and unchanged figure in chronological order',()=>{
  const pairs=logic.sharedPremiumYears([...reports].reverse());
  const comparison=pairs.find(item=>item.year==='2024');
  assert.equal(comparison.difference,-8);
  assert.deepEqual(Array.from(comparison.rows,row=>[row.edition.report,row.amount,row.edition.description]),
    [[2025,1759,'Average Alberta premium'],[2026,1751,'Full coverage premium']]);
  assert.equal(pairs.find(item=>item.year==='2023').difference,-1);
  assert.equal(pairs.find(item=>item.year==='2022').difference,0);
  assert.equal(logic.sharedPremiumYears([reports[0]]).length,0);
});
test('an additional edition can repeat a year without overwriting earlier values',()=>{
  const extra={report:2030,amounts:{2024:1770,2025:1910}};
  const pairs=logic.sharedPremiumYears([extra,...reports.filter(e=>[2025,2026].includes(e.report))]);
  const year=pairs.find(item=>item.year==='2024');
  assert.equal(year.rows.length,3);
  assert.equal(year.difference,11);
  assert.equal(pairs[0].year,'2025');
});
test('Static data, offline source receipt and browser syntax agree',()=>{
  const src=load('web/data.js');
  const body=src.slice(src.indexOf('=')+1).trim().replace(/;$/,'');
  const data=JSON.parse(body);
  assert.ok(Object.keys(data).length>0);
  const status=JSON.parse(load('web/status.json'));
  assert.equal(createHash('sha256').update(body).digest('hex'),status.sha256);
  assert.ok(Date.parse(status.checked_at)>=Date.parse(status.started_at));
  assert.ok(load('web/index.html').includes('data.js'));
  new vm.Script(src);
  new vm.Script(load('web/app.js'));
});
