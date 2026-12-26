"""Run in project root. pip install skyfield==1.55 skyfield-data==7.0.0 numpy"""
from skyfield.api import load,load_file,wgs84
from importlib.util import find_spec
from pathlib import Path
from skyfield.framelib import ecliptic_frame
from skyfield import almanac
import numpy as np,json
e=load_file(str(Path(find_spec('skyfield_data').origin).parent/'data/de421.bsp'))
ts=load.timescale(builtin=True)
start,end=ts.utc(2000,1,1),ts.utc(2031,1,1)
def planet(b):
 return e[b+(' barycenter' if b in ['Jupiter','Saturn','Uranus','Neptune','Pluto'] else '')]
def lon(b,t):
 return e['earth'].at(t).observe(planet(b)).apparent().frame_latlon(ecliptic_frame)[1].degrees
def norm(v):return (v+180)%360-180
def mars(t):return norm(lon('Mars',t)-lon('Sun',t))>0
def js(t):return norm(lon('Jupiter',t)-lon('Saturn',t))>0
def retro(t):return norm(lon('Mars',ts.tt_jd(t.tt+.05))-lon('Mars',ts.tt_jd(t.tt-.05)))>0
events=[]
for name,fn in [('Moon',almanac.moon_phases(e)),('Season',almanac.seasons(e)),('Mars',mars),('JS',js),('Retro',retro)]:
 if name not in ['Moon','Season']:fn.step_days=5
 t,k=almanac.find_discrete(start,end,fn)
 if name=='Mars':keep=abs(norm(lon('Mars',t)-lon('Sun',t)))>90
 elif name=='JS':keep=abs(norm(lon('Jupiter',t)-lon('Saturn',t)))<90
 else:keep=np.ones(len(k),dtype=bool)
 print(name,sum(keep),flush=True)
 for jd,z,ok in zip(t.tt,k,keep):
  if ok:events.append([name+str(int(z)*90 if name in ('Moon','Season') else 180 if name=='Mars' else 0),float(jd)-2451545])
# Six sites, no terrain or meteorology. Vary UT hour and calendar day.
sites=[['Hehuanshan',24.14,121.27],['Taipei',25.04,121.56],['Quito',-.18,-78.47],['Sydney',-33.87,151.21],['Tromso',69.65,18.96],['Dallas',32.78,-96.8]]
n=np.arange(31*12)
t=ts.utc(2000+n//12,n%12+1,1+(n*11)%28,(n*7+n//12)%24,17)
data={}
for name in 'Sun Moon Mercury Venus Mars Jupiter Saturn Uranus Neptune Pluto'.split():
 b=planet(name)
 v=e['earth'].at(t).observe(b).apparent()
 def local(lat,lon):
  alt,az,_=(e['earth']+wgs84.latlon(lat,lon)).at(t).observe(b).apparent().altaz()
  return np.round(np.array([az.degrees,alt.degrees]).T,9).tolist()
 data[name]=[v.position.au.T.tolist(),[local(x,y) for _,x,y in sites]]
 print(name,flush=True)
json.dump(dict(events=events,sites=sites,utc=t.utc_strftime('%Y-%m-%dT%H:%M:%SZ'),tt=(t.tt-2451545).tolist(),bodies=data),open('verification/sky28.json','w'),separators=(',',':'))
# Check additional equal-longitude events and solar-longitude markers.
from pathlib import Path
from collections import defaultdict
groups=defaultdict(list)
db=json.loads(Path('DB.js').read_text().split('=',1)[1].strip().rstrip(';'))
for key,k,ms,g,*pair in json.loads(Path('cycles.js').read_text().split('=',1)[1].strip().rstrip(';')):
 if g in (7,9):groups[tuple(pair)].append((key,ms,float(db['meteor'][int(k[2:])][3]) if g==7 else 0))
results={}
for pair,items in groups.items():
 keys,ms,goal=zip(*items)
 from datetime import datetime,timezone
 dates=[datetime.fromtimestamp(x/1000,timezone.utc) for x in ms]
 origin=ts.from_datetimes(dates).tt
 x=origin.copy()
 def error(jd):
  at=ts.tt_jd(jd)
  if pair:return norm(lon(pair[0],at)-lon(pair[1],at))
  return norm(lon('Sun',at)-goal)
 for _ in range(5):
  x-=error(x)*.002/(error(x+.001)-error(x-.001))
 assert max(abs(error(x)))<1e-6 and max(abs(x-origin))<1
 results.update(zip(keys,(x-2451545).tolist()))
json.dump(results,open('verification/extra28.json','w'),separators=(',',':'))
