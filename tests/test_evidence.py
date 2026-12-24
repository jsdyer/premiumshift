"""Independent checks on the scope and units of the published data."""
from pathlib import Path
import json,unittest
class Data(unittest.TestCase):
    def test_published_values(self):
        text=(Path(__file__).resolve().parents[1]/'web/data.js').read_text()
        data=json.loads(text.split('=',1)[1].strip().removesuffix(';'))
        self.assertTrue(data)
        for a in data['private_passenger']['profiles']:
            change=a['care_first_estimate_cad']-a['court_based_cad']
            assert a['estimated_change_cad']==change
            assert round(100*change/a['court_based_cad'],1)==a['estimated_change_pct']
        assert all('court_based_cad' not in a for a in data['motorcycle']['profiles'])
