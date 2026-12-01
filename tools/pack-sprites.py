from PIL import Image
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
import json
root=Path(__file__).resolve().parent.parent/'arcade-sprites'
kinds=json.loads((root/'manifest.json').read_text())['kinds']
groups=[['dink','drive','drop','lob','deadDink','aggressiveDink'],['reset','counter','speedup','roll','smash','block'],['punch','flick','servePower','serveTop','serveSlice','serveLob']]
def process(f):
 im=Image.open(f).convert('RGBA'); w,h=96,120; cols=12
 def write(part,ids):
  dest=Image.new('RGBA',(cols*w,((len(ids)+cols-1)//cols)*h))
  for j,i in enumerate(ids):
   x=(i%24)*128;y=(i//24)*160
   fr=im.crop((x,y,x+128,y+160)).resize((w,h),Image.Resampling.LANCZOS)
   dest.paste(fr,((j%cols)*w,(j//cols)*h))
  out=f.with_name(f.stem+'-'+part+'.png');dest.quantize(colors=256,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(out,compress_level=3)
 write('m',list(range(31)))
 for g,ks in enumerate(groups):write(str(g),[31+kinds.index(k)*24+i for k in ks for i in range(24)])
 return f.name
if __name__=='__main__':
 with ProcessPoolExecutor(max_workers=4) as ex:
  for f in ex.map(process,sorted(root.glob('athlete-?-?.png'))):print(f,flush=True)
 for f in root.glob('athlete-?-?.png'):f.unlink()
 (root/'manifest.json').write_text(json.dumps(dict(w=96,h=120,cols=12,frames=463,anchor=[48,102],groups=groups,idle=8,run=16,split=7,prep=8,swing=16,version='5.5')))
