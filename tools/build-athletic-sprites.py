"""Build footwork and arm-free shot sprite pages. The paddle arm is drawn at runtime."""
from pathlib import Path
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
import math, json, os
root=Path(__file__).resolve().parent.parent
src=(root/'tools/generate-athletes.py').read_text().split('def generate(task):')[0]
src=src.replace('W,H=128,160; S=3','W,H=96,120; S=2')
src=src.replace("theta=di*math.pi/4;", "theta=(di if di<8 else di-8+.5)*math.pi/4;")
src=src.replace('def draw(slot,di,mode,t):','def draw(slot,di,mode,t,back=False,body=False):')
src=src.replace(" if ':' in mode:",""" lateral=0; cross=0; reverse=False; lunge=0
 if mode in ('shuffle','cross','backpedal','lunge'):
  stride=math.sin(t*math.tau); wave=math.sin(t*math.tau); crouch=.20+.035*abs(wave); wrist=(.32,.40,1.02-.05*abs(wave))
  if mode=='shuffle':lateral=.16*wave;stride*=.20
  if mode=='cross':lateral=.24*wave;cross=.34*math.sin(t*math.tau);stride*=.50;turn=.20*wave
  if mode=='backpedal':stride=-stride*.80;reverse=True;crouch=.15+.035*abs(wave)
  if mode=='lunge':lunge=math.sin(t*math.pi);crouch=.13+.27*lunge;stride=.65*lunge;wrist=(.32,.4+.24*lunge,1.02-.27*lunge)
 if ':' in mode:""")
src=src.replace(' forward=.09+crouch*.35;',"""  if back:turn=-turn*.85; crouch+=.025*math.sin(t*math.pi)
 forward=.09+crouch*.35;""")
src=src.replace("foot=(j*(.24+crouch*.4+(.05*math.sin(t*math.pi) if mode=='split' else 0)),j*stride*.30,max(0,j*stride)*.10);knee=(j*.19,foot[1]*.62+.15+crouch*.25,.48*scale-crouch*.15);h=(j*hip,0,hz)","foot=(j*(.24+crouch*.4+(.05*math.sin(t*math.pi) if mode=='split' else 0))+lateral-j*cross, j*stride*.30+j*lunge*.20,max(0,j*stride)*.10 if not reverse else max(0,-j*stride)*.10);knee=(j*.19+lateral*.35,foot[1]*.62+.15+crouch*.25,.48*scale-crouch*.15);h=(j*hip,0,hz)")
src=src.replace('  shoulder=sh(j);wr=', '  if j==1 and body:continue\n  shoulder=sh(j);wr=')
exec(compile(src,'athletic-pose-generator','exec'))
groups=[['dink','drive','drop','lob','deadDink','aggressiveDink'],['reset','counter','speedup','roll','smash','block'],['punch','flick','servePower','serveTop','serveSlice','serveLob']]
W,H=96,120;cols=12

def write_page(slot,di,part,poses,base=None):
 atlas=base if base is not None else Image.new('RGBA',(cols*W,math.ceil(len(poses)/cols)*H))
 for i,(mode,t,back,body) in enumerate(poses):
  if mode is None:continue
  atlas.paste(draw(slot,di,mode,t,back,body),((i%cols)*W,(i//cols)*H))
 path=out/f'athlete-{slot}-{di}-{part}.png';tmp=path.with_suffix('.tmp')
 atlas.quantize(colors=256,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(tmp,format='PNG',compress_level=3);os.replace(tmp,path)

def build(task):
 slot,di=task
 m=Image.open(out/f'athlete-{slot}-{di}-m.png').convert('RGBA')
 write_page(slot,di,'m',[(None,0,False,False)]*31+[('idle',0,False,True)],m)
 write_page(slot,di,'f',[(k,i/16 if k!='lunge' else i/15,False,False) for k in ('shuffle','cross','backpedal','lunge') for i in range(16)])
 for g,ks in enumerate(groups):
  for back in (False,True):
   write_page(slot,di,('b' if back else '')+str(g),[(k+':'+part,i/(n-1),back,True) for k in ks for part,n in [('prep',8),('swing',16)] for i in range(n)])
 return slot,di
def build_half(task):
 slot,di=task
 write_page(slot,di,'m',[(k,i/(n-1) if k=='split' else i/n,False,False) for k,n in [('idle',8),('run',16),('split',7)] for i in range(n)]+[('idle',0,False,True)])
 write_page(slot,di,'f',[(k,i/16 if k!='lunge' else i/15,False,False) for k in ('shuffle','cross','backpedal','lunge') for i in range(16)])
 return slot,di
if __name__=='__main__':
 with ProcessPoolExecutor(max_workers=4) as pool:
  for result in pool.map(build_half if '--half' in __import__('sys').argv else build,[(s,d) for s in range(4) for d in (range(8,16) if '--half' in __import__('sys').argv else range(8))]):print('done',result,flush=True)
 (out/'manifest.json').write_text(json.dumps(dict(w=W,h=H,cols=12,anchor=[48,102],groups=groups,idle=8,run=16,split=7,prep=8,swing=16,footwork=['shuffle','cross','backpedal','lunge'],version='5.6',shotBody=True)))
