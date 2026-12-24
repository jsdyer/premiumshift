"""Convert reviewed public figures into downloadable data and an offline page payload."""
from pathlib import Path
import json,hashlib,csv
root=Path(__file__).resolve().parent
out=root/'web' if (root/'web').is_dir() else root
current=json.loads((root/'current.json').read_bytes())
def read(name):
    raw=(root/name).read_bytes()
    assert name.endswith(hashlib.sha256(raw).hexdigest()[:16]+'.json')
    return json.loads(raw)
d=read(current['edition'])
reports=read(current['listing'])['reports']
d['checked']=current['checked_utc']
d['reports']=json.loads((root/'market.json').read_bytes())
d['unreviewed']=[url for url in reports if 'Annual' in url and url not in {m['url']for m in d['reports']} and not any(f'/{y}-AIRB-' in url for y in [2021,2022])]
rows=[]
for kind in ['private_passenger','motorcycle']:
    for r in d[kind]['profiles']:
        profile={'class':kind,**d[kind]['common'],**r}
        if kind=='private_passenger':
            change=r['care_first_estimate_cad']-r['court_based_cad']
            assert change==r['estimated_change_cad']
            assert round(change/r['court_based_cad']*100,1)==r['estimated_change_pct']
        rows.append(profile)
assert len({(r['class'],r['airb_profile'])for r in rows})==len(rows)
for r in d['reports']:
    assert r['url'].startswith('https://www.airbfordrivers.ca/') and len(r['sha256'])==64
(out/'data.js').write_text('const PREMIUM='+json.dumps(d,separators=(',',':'))+';\n')
with (out/'profiles.csv').open('w',newline='')as f:
    w=csv.DictWriter(f,fieldnames=list(dict.fromkeys(k for r in rows for k in r)),lineterminator='\n')
    w.writeheader()
    w.writerows(rows)
with (out/'market.csv').open('w',newline='') as f:
    w=csv.writer(f,lineterminator='\n')
    w.writerow(['report_year','measure_as_labelled','premium_year','cad','url'])
    for item in d['reports']:
        for year,n in item['amounts'].items():
            w.writerow([item['report'],item['description'],year,n,item['url']])
print(len(rows),'profiles',len(d['reports']),'market editions')
