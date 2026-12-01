from PIL import Image, ImageDraw
from pathlib import Path
import math,json, concurrent.futures, os
out=Path(__file__).resolve().parent.parent/'arcade-sprites'; out.mkdir(exist_ok=True); W,H=128,160; S=3; cols=24; unit=25; anchor=(32,68)
# Each shot has its own preparation, impact, follow-through, knee flex and paddle direction.
P={
'deadDink':[(.29,.27,.49),(.27,.51,.56),(.25,.56,.76),.28,(.03,.6,.65)],
'aggressiveDink':[(.47,-.13,.70),(.40,.54,.85),(-.17,.61,1.27),.19,(-.35,.6,1)],
'block':[(.23,.43,1.02),(.24,.60,1.05),(.25,.57,1.06),.12,(0,.9,.15)],
'punch':[(.43,.11,1.13),(.30,.72,1.12),(.06,.65,1.16),.12,(-.08,.95,.3)],
'flick':[(.34,.26,.82),(.29,.58,1.06),(-.06,.52,1.46),.15,(-.65,.5,.75)],
'counter':[(.56,-.14,1.08),(.41,.6,1.12),(-.36,.39,1.41),.12,(-.65,.5,.43)],
'speedup':[(.51,-.18,.88),(.40,.59,1.02),(-.27,.52,1.34),.16,(-.58,.55,.6)],
'roll':[(.48,-.16,.70),(.39,.54,1.16),(-.21,.45,1.70),.12,(-.35,.33,.95)],
'dink':[(.36,.22,.58),(.33,.55,.67),(.24,.57,.99),.23,(-.03,.34,.94)],
'drive':[(.71,-.52,.85),(.48,.58,1.0),(-.51,.29,1.43),.12,(-.7,.25,.7)],
'drop':[(.47,-.34,.47),(.41,.51,.71),(.05,.68,1.33),.20,(-.12,.37,.9)],
'lob':[(.36,-.19,.44),(.38,.60,.80),(.08,.53,1.72),.17,(-.04,.20,1)],
'smash':[(.43,-.20,1.94),(.32,.37,2.10),(-.40,.59,.75),.03,(-.5,.73,-.5)],
'reset':[(.24,.21,.73),(.25,.48,.73),(.18,.50,.89),.24,(0,.75,.45)],
'servePower':[(.71,-.53,.57),(.47,.50,.71),(-.49,.30,1.47),.10,(-.7,.3,.7)],
'serveTop':[(.59,-.39,.53),(.44,.52,.74),(-.25,.43,1.68),.13,(-.4,.25,.95)],
'serveSlice':[(.69,-.35,.72),(.43,.59,.77),(-.55,.34,.98),.12,(-.9,.5,.1)],
'serveLob':[(.39,-.21,.45),(.38,.62,.72),(.02,.48,1.73),.17,(-.03,.28,1)]}
def mix(a,b,t):return tuple(x+(y-x)*t for x,y in zip(a,b))
def ease(t):return t*t*(3-2*t)
def color(c,m=1):return tuple(max(0,min(255,round(v*m))) for v in c)
frames=[('idle',i/8) for i in range(8)]+[('run',i/16) for i in range(16)]+[('split',i/6) for i in range(7)]
for k in P:frames += [(k+':prep',i/7) for i in range(8)]+[(k+':swing',i/15) for i in range(16)]
rows=math.ceil(len(frames)/cols)
def draw(slot,di,mode,t):
 female=slot%2==1; jersey=(34,109,196) if slot<2 else (197,43,54); shorts=(225,231,240) if slot<2 else (35,42,54); skin=[(222,176,146),(237,190,161),(222,170,143),(234,190,158)][slot]; hair=[(69,44,32),(127,86,45),(83,49,31),(162,117,62)][slot]; theta=di*math.pi/4;c,s=math.cos(theta),math.sin(theta)
 def rot(v):x,y,z=v;return x*c+y*s,x*s-y*c,z
 def proj(v):x,y,z=rot(v);return (anchor[0]+x*unit)*S,(anchor[1]+y*unit*.42-z*unit*.96)*S
 def dep(v):x,y,z=rot(v);return y+z*.38
 layers=[]
 def seg(a,b,r1,r2,col,l=0):layers.append((dep(mix(a,b,.5))+l,('seg',a,b,r1,r2,col)))
 def ell(a,rx,ry,col,l=0):layers.append((dep(a)+l,('ell',a,rx,ry,col)))
 def poly(pts,col,l=0):layers.append((sum(dep(p) for p in pts)/len(pts)+l,('poly',pts,col)))
 scale=.95 if female else 1.04;sw=.225 if female else .265; hip=.18 if female else .19;idle=(.32,.40,1.02);wrist=idle;paddle=(.05,.6,.8);crouch=.13;stride=0;lift=0;turn=0
 if mode=='idle':crouch=.13+.012*math.sin(t*math.tau);wrist=(.32,.40,1.02+.018*math.sin(t*math.tau))
 if mode=='run':stride=math.sin(t*math.tau);crouch=.13-.06*abs(stride);wrist=(.32,.40+.13*stride,1.02-.06*abs(stride))
 if mode=='split':crouch=.13+.15*math.sin(t*math.pi)
 if ':' in mode:
  k,part=mode.split(':');pre,hit,fin,flex,finp=P[k];crouch=flex
  if part=='prep':
   q=ease(t);wrist=mix(idle,pre,q);turn=(.42 if k in ['drive','servePower','serveTop','serveSlice','counter','speedup','smash'] else .09)*q;paddle=mix((.05,.6,.8),(0,-.24,1) if k=='smash' else (.6,-.15,.65) if turn>.15 else (.12,.45,.8),q);crouch=.13+(flex-.13)*q;lift=q if k=='smash' else 0
  elif t<.55:
   q=ease(t/.55);wrist=mix(hit,fin,q);paddle=mix((.12,.9,.22) if k=='smash' else (.10,.73,.7),finp,q);turn=-.42*q;lift=(1-q)*.35 if k=='smash' else 0
  else:
   q=ease((t-.55)/.45);wrist=mix(fin,idle,q);paddle=mix(finp,(.05,.6,.8),q);crouch=flex+(.13-flex)*q;turn=-.42*(1-q)
 forward=.09+crouch*.35;hz=(.94-crouch*.6)*scale;sz=(1.43-crouch)*scale;headz=(1.68-crouch)*scale
 # twist shoulders in local plane, keep ground contact at the anchor
 def sh(j):return j*sw*math.cos(turn),forward+j*sw*math.sin(turn),sz
 for j in [-1,1]:
  foot=(j*(.24+crouch*.4+(.05*math.sin(t*math.pi) if mode=='split' else 0)),j*stride*.30,max(0,j*stride)*.10);knee=(j*.19,foot[1]*.62+.15+crouch*.25,.48*scale-crouch*.15);h=(j*hip,0,hz)
  seg(h,knee,.099 if female else .113,.07,skin);seg(knee,foot,.074,.048,skin);seg(h,mix(h,knee,.57 if female else .76),.113,.087,shorts,.015);seg(mix(knee,foot,.81),foot,.058,.06,(236,239,243),.015);seg((foot[0],foot[1]-.09,foot[2]+.025),(foot[0],foot[1]+.15,foot[2]+.035),.075,.063,(232,235,241),.06)
 if female:
  for j in [-1,1]:poly([(-.17,j*.13,hz+.05),(.17,j*.13,hz+.05),(.29,j*.17,hz-.25),(-.29,j*.17,hz-.25)],shorts,.03)
 seg((0,forward,sz),(0,forward,headz-.07),.065,.065,skin,.02)
 # four shaded torso panels, tapered waist and shoulder seams
 for j in [-1,1]:
  poly([(sh(-1)[0],sh(-1)[1]+j*.10,sz),(sh(1)[0],sh(1)[1]+j*.10,sz),(.17,j*.10,hz),(-.17,j*.10,hz)],color(jersey,1 if j>0 else .80))
  poly([(sh(j)[0],sh(j)[1]-.10,sz),(sh(j)[0],sh(j)[1]+.10,sz),(j*.17,.10,hz),(j*.17,-.10,hz)],color(jersey,.65 if j<0 else .89))
  seg(sh(j),(sh(j)[0]*.82,sh(j)[1],sz-.10),.027,.018,color(jersey,1.42),.025)
 ell((0,forward+.025,headz),.115,.145,skin,.06);ell((0,forward-.025,headz+.065),.116,.089,hair,.09)
 if female:seg((0,forward-.12,headz+.035),(-.05*stride,forward-.27,headz-.24),.062,.035,hair,-.1)
 if c<.4:
  for j in [-1,1]:ell((j*.042,forward+.10,headz+.012),.014,.012,(62,53,50),.13)
  seg((0,forward+.118,headz-.015),(0,forward+.12,headz-.036),.012,.008,color(skin,.78),.13)
 for j in [-1,1]:
  shoulder=sh(j);wr=(wrist[0]*scale,wrist[1],wrist[2]*scale) if j==1 else (-.36-.13*lift,.28+.18*lift-.10*stride,(.99+.65*lift+.04*stride)*scale);el=mix(shoulder,wr,.50);el=(el[0]+j*.09,el[1]-.075,el[2]-.06)
  seg(shoulder,el,.063 if female else .081,.047,skin,.035);seg(el,wr,.049,.036,skin,.035);ell(wr,.047,.054,skin,.05)
  if not female:seg(shoulder,mix(shoulder,el,.43),.089,.072,jersey,.05)
  if j==1:
   norm=math.sqrt(sum(v*v for v in paddle));v=tuple(n/norm for n in paddle);tip=tuple(wr[i]+v[i]*.38 for i in range(3));neck=tuple(wr[i]+v[i]*.13 for i in range(3));seg(wr,neck,.026,.025,(44,48,55),.08);seg(neck,tip,.115,.109,(29,37,49),.08);seg(mix(neck,tip,.28),mix(neck,tip,.84),.075,.072,(55,70,84),.085)
 im=Image.new('RGBA',(64*S,80*S));d=ImageDraw.Draw(im)
 for _,o in sorted(layers,key=lambda l:l[0]):
  if o[0]=='seg':
   _,a,b,r1,r2,col=o;ax,ay=proj(a);bx,by=proj(b);r1*=unit*S;r2*=unit*S;ln=math.hypot(bx-ax,by-ay) or 1;nx=-(by-ay)/ln;ny=(bx-ax)/ln
   for m,shade,offset in [(1.09,.50,0),(1,.78,0),(.82,1.02,-.08),(.42,1.17,-.22)]:
    x1=ax+nx*r1*offset;y1=ay+ny*r1*offset;x2=bx+nx*r2*offset;y2=by+ny*r2*offset;ra=r1*m;rb=r2*m;co=color(col,shade);d.polygon([(x1+nx*ra,y1+ny*ra),(x2+nx*rb,y2+ny*rb),(x2-nx*rb,y2-ny*rb),(x1-nx*ra,y1-ny*ra)],fill=co);d.ellipse((x1-ra,y1-ra,x1+ra,y1+ra),fill=co);d.ellipse((x2-rb,y2-rb,x2+rb,y2+rb),fill=co)
  elif o[0]=='ell':
   _,a,rx,ry,col=o;x,y=proj(a);rx*=unit*S;ry*=unit*S;d.ellipse((x-rx-1,y-ry-1,x+rx+1,y+ry+1),fill=color(col,.54));d.ellipse((x-rx,y-ry,x+rx,y+ry),fill=color(col,.88));d.ellipse((x-rx*.9,y-ry*.94,x+rx*.46,y+ry*.72),fill=color(col,1.08))
  else:
   _,pts,col=o;pts=[proj(p) for p in pts];d.polygon(pts,fill=col);d.line(pts+[pts[0]],fill=color(col,.60),width=2)
 return im.resize((W,H),Image.Resampling.LANCZOS)
def generate(task):
 slot,di=task
 atlas=Image.new('RGBA',(cols*W,rows*H))
 for i,(mode,t) in enumerate(frames):atlas.paste(draw(slot,di,mode,t),((i%cols)*W,(i//cols)*H))
 path=out/f'athlete-{slot}-{di}.png'
 tmp=path.with_suffix('.tmp')
 atlas.quantize(colors=256,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(tmp,format='PNG',compress_level=3)
 os.replace(tmp,path)
 return path.name,path.stat().st_size
if __name__=='__main__':
 with concurrent.futures.ProcessPoolExecutor(max_workers=4) as pool:
  for result in pool.map(generate,[(slot,di) for slot in range(4) for di in range(8)]):print(*result,flush=True)
 (out/'manifest.json').write_text(json.dumps(dict(w=W,h=H,anchor=[64,136],cols=cols,frames=len(frames),kinds=list(P),idle=8,run=16,split=7,prep=8,swing=16,version='5.4')))
