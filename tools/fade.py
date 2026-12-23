# Smooth only the cuts to black: the 4 frames after each white→black cut blend from the last white frame into the black one.
import subprocess,sys,numpy as np
src,dst=sys.argv[1],sys.argv[2]
W=H=1080;N=4;CUTS=[86,150,301,561,712]
ease=lambda x:x*x*(3-2*x)
alpha=[ease((i+1)/(N+1)) for i in range(N)]   # 0.10 0.35 0.65 0.90
dec=subprocess.Popen(['ffmpeg','-v','error','-i',src,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-i',src,
  '-map','0:v','-map','1:a','-c:v','libx264','-preset','slow','-crf','12','-profile:v','high','-level','4.1','-pix_fmt','yuv420p','-bf','0',
  '-c:a','copy','-movflags','+faststart',dst],stdin=subprocess.PIPE)
prev=None;held={};i=0;sz=W*H*3
while True:
  b=dec.stdout.read(sz)
  if len(b)<sz:break
  f=np.frombuffer(b,np.uint8).reshape(H,W,3)
  # softer flicker on black: each black frame carries a white veil of strength a (the corner brightness);
  # the veil is taken off exactly, then put back at 40 %
  cb=np.mean([f[:16,:16].mean(),f[:16,-16:].mean(),f[-16:,:16].mean(),f[-16:,-16:].mean()])
  if cb<80:
    av=min(0.5,cb/255.0);g=f.astype(np.float32);g0=(g-255*av)/(1-av);a2=av*0.4
    f=np.clip(g0*(1-a2)+255*a2+0.5,0,255).astype(np.uint8)
  for c in CUTS:
    if c-1==i:held[c]=f.copy()
    if c<=i<c+N:
      a=alpha[i-c];g=f.astype(np.float32);f=((255-g)*(1-a)+g*a+0.5).astype(np.uint8)
  enc.stdin.write(f.tobytes());i+=1
enc.stdin.close();enc.wait();dec.wait();print('frames',i)
