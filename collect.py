"""Build the reviewed AIRB comparison. Reject a revised report until its figures are reviewed."""
from pathlib import Path
from hashlib import sha256
import json, datetime, re, html
import subprocess

SOURCE = 'https://www.airbfordrivers.ca/wp-content/uploads/2026/09/Care-First-Premium-Impact-by-Profile-.pdf'
EXPECTED = '598bf46317427a6133cba51bb7fb1c35beaa928956e70fbe8cb70ce7d19eaa78'
ROOT = Path(__file__).resolve().parent


def build(raw):
    if sha256(raw).hexdigest() != EXPECTED:
        raise ValueError('Unreviewed PDF. Check basis, coverage and values before creating another edition.')
    # AIRB p. 4. Dollar pairs transcribed from the text, not estimated from the height of bars.
    profiles = []
    for code, sex, age, years, previous, estimate in [
        ('01', 'M', 20, 2, 10321, 7227),
        ('04', 'F', 20, 2, 8865, 6418),
        ('02', 'M', 45, 27, 3872, 3286),
        ('05', 'F', 45, 27, 3833, 3327),
        ('11', 'F', 45, 2, 7910, 6238),
        ('07', 'M', 40, 22, 5565, 4664),
    ]:
        profiles.append(dict(airb_profile=code, sex=sex, age=age, years_licensed=years,
                             court_based_cad=previous, care_first_estimate_cad=estimate,
                             estimated_change_cad=estimate-previous,
                             estimated_change_pct=round(100*(estimate-previous)/previous, 1)))
    profiles[-1].update(vehicle='2023 Tesla Model Y 75D Long Range',km_per_year=15000)
    return {
        'source': SOURCE, 'source_sha256': EXPECTED, 'jurisdiction': 'Alberta',
        'published': '2026-09', 'type': 'Selected modelled premium comparisons from AIRB filings',
        'basis': 'Care-First filings versus court-based system for the same profile',
        'policy_reference': 'https://www.alberta.ca/automobile-insurance-reform',
        'accidents_from': '2027-01-01',
        'private_passenger': {
            'reference': 'AIRB printed pp. 4–5 and 12',
            'common': {'vehicle': '2018 Honda CR-V EX 4DR AWD', 'km_per_year': 10000,
                       'commute_km_each_way': 15, 'licence_class': 5, 'single': True,
                       'driver_training': False, 'sef44': True, 'liability_cad': 1000000,
                       'collision_deductible_cad': 1000,
                       'comprehensive_deductible_cad': 500},
            'profiles': profiles},
        'motorcycle': {
            'reference': 'AIRB printed p. 9 and appendix',
            'common': {'licence_class': 6, 'sef44': True, 'liability_cad': 1000000,
                       'collision_deductible_cad': 1000, 'comprehensive_deductible_cad': 500},
            'profiles': [
                {'airb_profile': '01', 'sex': 'M', 'age': 20, 'years_licensed': 3,
                 'vehicle': '2019 Yamaha YZF R6 ABS', 'km_per_year': 3000,
                 'commute_km_each_way': 5, 'estimated_change_pct': 37.7},
                {'airb_profile': '02', 'sex': 'M', 'age': 45, 'years_licensed': 22,
                 'vehicle': '2017 Harley-Davidson FLHTCU', 'km_per_year': 6000,
                 'commute_km_each_way': 0, 'estimated_change_pct': 79.4}
            ]},
        'private_passenger_market_estimate': {
            'reference': 'AIRB printed p. 2, market-wide estimate separate from model profiles',
            'estimated_change_pct': -13.7, 'approximate_change_per_vehicle_cad': -297}
    }


if __name__ == '__main__':
    source = subprocess.check_output(['curl', '-fsSL', '--proto', '=https', '--retry', '2',
                                      '--max-time', '60', '--max-filesize', '6000000', SOURCE])
    result = build(source)
    data = (json.dumps(result, ensure_ascii=False, indent=2) + '\n').encode()
    output = ROOT / ('edition-' + sha256(data).hexdigest()[:16] + '.json')
    if not output.exists():
        output.write_bytes(data)
    market = 'https://www.airbfordrivers.ca/market-and-trends-reports/'
    index = subprocess.check_output(['curl','-fsSL','--proto','=https','--retry','2','--max-time','60','--max-filesize','5000000',market]).decode()
    pdfs = sorted({html.unescape(url) for url in re.findall(r"""href=["'](https://www.airbfordrivers.ca/[^"']+?\.pdf)["']""",index,re.I)})
    if len(pdfs) < 3:
        raise ValueError('Review market report listings')
    listing = (json.dumps(dict(url=market,reports=pdfs),indent=2)+'\n').encode()
    file = ROOT / ('reports-'+sha256(listing).hexdigest()[:16]+'.json')
    if not file.exists():
        file.write_bytes(listing)
    stamp = datetime.datetime.now(datetime.timezone.utc)
    record = json.dumps(dict(edition=output.name,checked_utc=stamp.isoformat(timespec='seconds'),listing=file.name),indent=2)+'\n'
    (ROOT/'checks').mkdir(exist_ok=True)
    (ROOT/'checks'/stamp.strftime('%Y%m%dT%H%M%SZ.json')).write_text(record)
    (ROOT/'current.json').write_text(record)
    print(output.name, '6 private passenger profiles, 2 motorcycle profiles,', len(pdfs), 'linked reports')
