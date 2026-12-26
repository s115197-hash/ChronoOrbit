from pathlib import Path
import csv,json,math,hashlib
def rows(f):return list(csv.reader(open(f+'.csv',encoding='utf-8-sig')))[1:]
ecl=[]
for sy,k,tt,c,id,dt,date in json.load(open('case.json')):
 ecl.append([k+id,k+c,tt,int(dt),' '.join(date[:3]),date[3]])
assert len(ecl)==14365
trans=[[n,float(j)-2451545] for n,_,_,j,*_ in rows('v2/out/transits')]
# Independent import check using normalized fields in source files.
flags=dict(rows('v2/out/HYG_flags'))
def sex(v):
 a,b,c=map(float,v.lstrip('+-').split(':'))
 return math.copysign(a+b/60+c/3600,-1 if v[0]=='-' else 1)
def digest(a):return hashlib.sha256(json.dumps(a,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
raw={'stars':[[h,n,round(float(r)*15*1e6),round(float(d)*1e6),round(float(m)*100),round(round(float(l)*3.26156,2)*100) if flags[i]!='unknown' else 0] for i,h,n,r,d,l,_,_,m,_ in rows('kit/HYG_v41')],
'deep':[[n,k,round(sex(r)*1e6)*15,round(sex(d)*1e6),c,int(m or 0)] for n,k,r,d,c,m in rows('kit/OpenNGC')],
'cities':[[n,a,round(float(x)*1e5),round(float(y)*1e5),c,z] for _,n,a,x,y,c,z in rows('kit/GeoNames')]}
for k in ['sites','minor','comet','meteor','historical']:raw[k]=rows('v2/out/'+k)
raw['dist']=[[i,l] for i,_,l,_ in rows('v2/out/distance')]
raw['names']=[[e,z] for z,e in rows('v2/out/planet_names')]
json.dump(dict(ecl=ecl,trans=trans,checks={k:[len(a),digest(a)] for k,a in raw.items()}),open('verification/ref28.json','w'),separators=(',',':'))
