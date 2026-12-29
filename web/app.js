'use strict';
const $=id=>document.getElementById(id);
const text=(id,s)=>$(id).textContent=s;
const el=(tag,s)=>{const n=document.createElement(tag);n.textContent=s;return n};
const money=(n,monthly=false)=>'$'+Math.abs(n).toLocaleString('en-CA',{minimumFractionDigits:monthly?2:0,maximumFractionDigits:monthly?2:0});
const percent=n=>(n<0?'−':n>0?'+':'')+Math.abs(n).toFixed(1)+'%';
const names={C01:'20 · Man · CR-V',C04:'20 · Woman · CR-V',C02:'45 · Man · CR-V',C05:'45 · Woman · CR-V · 27 yrs',C11:'45 · Woman · CR-V · 2 yrs',C07:'40 · Man · Model Y',M01:'20 · Man · Yamaha',M02:'45 · Man · Harley-Davidson'};
const drivers=Object.fromEntries(['private_passenger','motorcycle'].flatMap(type=>PREMIUM[type].profiles.map(p=>[(type==='motorcycle'?'M':'C')+p.airb_profile,{...PREMIUM[type].common,...p}])));
const list=Object.keys(drivers);
$('pick').replaceChildren(...list.map(k=>new Option(names[k],k)));
const reports=[...PREMIUM.reports].sort((a,b)=>a.report-b.report);
const overlaps=sharedPremiumYears(reports);
$('edition').replaceChildren(...reports.map((r,i)=>new Option(r.report+' · '+r.description,i)).reverse());
function band(label,amount,scale,shown){
 const b=el('div',''),title=el('span',label),line=el('span',''),fill=el('i','');
 title.append(el('b',shown));
 b.className='band';line.className='meter';
 fill.style.width=(amount/scale*100)+'%';
 line.append(fill);b.append(title,line);return b;
}
function render(){
 const key=$('pick').value,p=drivers[key],delta=p.estimated_change_pct;
 const car=key[0]==='C';
 $('period').disabled=!car;
 $('period').parentElement.hidden=!car;
 if(!car)$('period').value='1';
 const part=+$('period').value;
 text('vehicle',p.vehicle);
 text('profile','Profile '+p.airb_profile);
 const cash=n=>money(n/part,part===12);
 const a=car?p.court_based_cad:100,b=car?p.care_first_estimate_cad:100+delta,cap=Math.max(a,b);
 $('chart').classList.toggle('up',delta>0);
 $('chart').replaceChildren(band('Court-based',a,cap,car?cash(a):'100'),band('Care-First',b,cap,car?cash(b):b.toFixed(1)));
 text('basis',car?(part===1?'Annual figures in Canadian dollars.':'Annual premiums divided by 12, before any payment fees.'):'Index only. Start at 100 to see the percentage increase. No dollar pair is plotted for this rider.');
 $('ticket').classList.toggle('up',delta>0);
 text('shift',percent(delta));
 text('delta',car?cash(b-a)+(delta<0?' less':' more')+(part===1?' per year':' per month'):'Higher estimated premium');
 const market=PREMIUM.private_passenger_market_estimate.estimated_change_pct;
 const gap=Math.abs(delta-market);
 text('story',car?'The estimated reduction is '+gap.toFixed(1)+' percentage points '+(delta<market?'larger':'smaller')+' than the 13.7% passenger vehicle estimate.':'The 13.7% headline reduction applies to passenger vehicles. Motorcycles are a separate class.');
 text('driver',(p.sex==='M'?'Man':'Woman')+', age '+p.age+' · '+p.years_licensed+' years licensed · '+p.km_per_year.toLocaleString('en-CA')+' km/year · '+(p.commute_km_each_way?p.commute_km_each_way+' km each way to work':'no commute')+' · '+(car?'Class 5':'Class 6')+'.');
 for(const button of $('slope').children)button.setAttribute('aria-pressed',button.dataset.driver===key);
}
function slope(){
 const scale=Math.ceil(Math.max(...list.map(k=>Math.abs(drivers[k].estimated_change_pct)))/10)*10;
 for(const k of [...list].sort((a,b)=>drivers[a].estimated_change_pct-drivers[b].estimated_change_pct)){
  const n=drivers[k].estimated_change_pct,b=el('button',''),track=el('span',''),fill=el('i','');
  b.dataset.driver=k;track.className='meter';
  fill.style.width=Math.abs(n)/scale*50+'%';fill.style.left=(50+Math.min(n,0)/scale*50)+'%';
  track.append(fill);
  b.classList.toggle('up',n>0);
  b.append(el('span',names[k]),track,el('b',percent(n)));
  b.onclick=()=>{$('pick').value=k;render();$('pick').focus({preventScroll:true});$('task').scrollIntoView()};
  $('slope').append(b);
 }
}
function experience(after){
 const field=after?'care_first_estimate_cad':'court_based_cad',a=drivers.C11[field],b=drivers.C05[field],max=Math.max(a,b);
 $('old').setAttribute('aria-pressed',!after);$('new').setAttribute('aria-pressed',after);
 const note=el('p','The gap is '+money(a-b)+' a year under the '+(after?'Care-First':'court-based')+' model. Both examples assume 10,000 km a year.');note.className='insight';
 $('experience').replaceChildren(band('2 years licensed',a,max,money(a)),band('27 years licensed',b,max,money(b)),note);
}
function reportLink(edition){
 const link=el('a',edition.report+' report (PDF)');
 // The executive summaries in these reviewed PDFs all start on PDF page 4.
 const page=edition.summary_page ?? ([2023,2024,2025,2026].includes(edition.report)?4:null);
 link.href=edition.url+(page?'#page='+page:'');
 return link;
}
function compareEditions({year,rows,difference}){
 for(const button of $('premium-years').children)button.setAttribute('aria-pressed',button.textContent===year);
 const amounts=el('div','');
 amounts.className='report-pair';
 for(const {edition,amount} of rows){
  const item=el('div','');
  item.append(reportLink(edition),el('strong',money(amount)),el('span',edition.description));
  amounts.append(item);
 }
 const first=rows[0].edition.report,last=rows.at(-1).edition.report;
 const delta=difference===0?'unchanged':money(difference)+(difference<0?' lower':' higher');
 const note=el('p','For '+year+', the figure is '+delta+' in the '+last+' report compared with the '+first+' report.');
 note.className='report-delta';
 $('same-year').replaceChildren(amounts,note);
}
for(const comparison of overlaps){
 const button=el('button',comparison.year);
 button.type='button';
 button.onclick=()=>compareEditions(comparison);
 $('premium-years').append(button);
}
$('editions').hidden=!overlaps.length;
function market(){
 const selected=reports[+$('edition').value];
 const {start,before,end,after,change,percent:rate}=annualChange(selected);
 const high=Math.max(before,after);
 const diff=change===0?'No change':money(change)+(change>0?' more':' less')+' ('+percent(rate)+')';
 const sum=el('p','');
 sum.append(el('strong',diff),' from '+start+' to '+end+' · ',reportLink(selected));
 $('market').replaceChildren(band(start,before,high,money(before)),band(end,after,high,money(after)),sum);
 const match=overlaps.find(item=>Object.hasOwn(selected.amounts,item.year));
 if(overlaps.length)compareEditions(match||overlaps[0]);
}
$('pick').onchange=render;$('period').onchange=render;$('edition').onchange=market;
$('old').onclick=()=>experience(false);$('new').onclick=()=>experience(true);
text('checked','Profile PDF and report directory checked '+PREMIUM.checked.slice(0,10)+' UTC. The market comparison uses selected figures from the executive summaries of '+reports.length+' annual reports.'+(PREMIUM.unreviewed.length?' Additional reports are awaiting review.':''));
slope();render();experience(true);market();
