import subprocess, sys, numpy as np
src = sys.argv[1]
W, H = 360, 70
p = subprocess.run(["ffmpeg","-v","error","-i",src,"-vf","crop=360:70:0:405","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True,check=True)
f = np.frombuffer(p.stdout,np.uint8).reshape(-1,H,W,3)
m = (f.min(3) > 225)
cnt = m.sum((1,2))
ch = []
for i in range(1,len(m)):
    a,b = m[i-1],m[i]
    u = (a|b).sum()
    if u>40 and (a^b).sum()/u > 0.5: ch.append(i)
# fusionar cambios a menos de 4 cuadros
ev=[]
for c in ch:
    if not ev or c-ev[-1]>3: ev.append(c)
dur=len(m)/30
gaps=np.diff(ev)/30
print(f"{src.split('/')[-1]}: cambios de letra={len(ev)}  por segundo={len(ev)/dur:.2f}  intervalo mediano={np.median(gaps):.2f}s  frames con letra={np.mean(cnt>40)*100:.0f}%")
