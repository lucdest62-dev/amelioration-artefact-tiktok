import sys,subprocess,tempfile,os,numpy as np
raw=os.path.join(tempfile.gettempdir(),'vidcheck.raw')
f=sys.argv[1]
subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=108:108,format=gray','-f','rawvideo','-y',raw],check=True)
fr=np.fromfile(raw,np.uint8).reshape(-1,108,108)
m=fr<100;ch=[i for i in range(1,len(fr)) if (m[i]^m[i-1]).sum()>20]
print('   mots dans la vidéo à :',' '.join(f'{i/30:.3f}' for i in ch),'s  (son : 1.000 2.000 3.000 4.000 5.000, doigt ≈ 0.96…)')
