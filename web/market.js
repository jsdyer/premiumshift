'use strict';

// Only two observations from the same edition belong in an annual change.
function annualChange(edition) {
 const pair=Object.entries(edition.amounts).sort(([a],[b])=>Number(a)-Number(b));
 if(pair.length!==2 || +pair[1][0]!==+pair[0][0]+1 ||
    pair.some(([,value])=>!Number.isFinite(value)||value<=0)){
  throw new Error('Expected two consecutive years with positive annual premiums');
 }
 const [[start,before],[end,after]]=pair;
 const change=after-before;
 return {start,before,end,after,change,percent:100*change/before};
}

// Keep all published figures, including those repeated without a change.
function sharedPremiumYears(editions) {
 const grouped=new Map();
 for(const edition of [...editions].sort((a,b)=>a.report-b.report)){
  for(const [year,amount] of Object.entries(edition.amounts)){
   if(!grouped.has(year))grouped.set(year,[]);
   grouped.get(year).push({edition,amount});
  }
 }
 return [...grouped].filter(([,rows])=>rows.length>1).sort(([a],[b])=>b-a)
  .map(([year,rows])=>({year,rows,difference:rows.at(-1).amount-rows[0].amount}));
}
