"""Where the falling digits may be seen: only in the open distance, never on people, screens, objects or the ground.

  python digits.py <media folder film>

Reads the distance maps (N-z.webp, N-t-z.webp) and writes N-sky.webp and N-t-sky.webp: white is open, black is closed.
"""
import sys,cv2,numpy as np
d=sys.argv[1];ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
# The same numbers as TALL in places.ts: which part of the wide picture a phone shows, and where it lies in the tall one
TALL=[[.215,.775,.2737,.7259],[.375,.995,.2957,.7044],[.008,.585,.2803,.7193],[.15,.995,.3229,.6226],[.018,.985,.3418,.6037],[.06,.93,.3273,.6182],[.285,.765,.2091,.7364],[.085,.915,.3295,.6345]]
# Farther away than this, and above this line (wide picture, tall picture)
FAR=[(.16,.56),(.08,.46),(.13,.44),(.15,.5),(.055,.46),(.1,.3),(.3,.52),(.1,.5)];FART=[(.24,.5),(.12,.46),(.62,.42),(.34,.47),(.45,.4),(.3,.42),(.4,.46),(.36,.46)]
# Closed shapes, in the wide picture (they may reach above it, where only the tall picture goes on)
SHUT={1:[[(.36,.12),(.64,.12),(.66,.9),(.34,.9)]],2:[[(.93,-.1),(1,-.1),(1,.5),(.93,.5)]],3:[[(0,-.33),(.13,-.2),(.27,-.02),(.5,.2),(.58,.9),(0,.9)]],
 4:[[(0,0),(.2,0),(.2,1),(0,1)],[(.15,.02),(.33,-.02),(.42,.3),(.42,.26),(.56,.02),(.72,-.02),(.8,.16),(1,.12),(1,1),(.15,1)]],5:[[(-.1,-2),(1.1,-2),(1.1,2),(-.1,2)]],
 7:[[(.28,-.02),(.42,-.02),(.5,.25),(.62,-.04),(.78,-.04),(.78,.95),(.28,.95)]],8:[[(-.1,-.24),(1.1,-.24),(1.1,1),(-.1,1)]]}
for i in range(1,9):
    a,b,t,e=TALL[i-1]
    for tall in(0,1):
        z=cv2.imread(f'{d}/{i}{"-t" if tall else ""}-z.webp',0).astype(np.float32)/255;h,w=z.shape;far,low=(FART if tall else FAR)[i-1]
        m=(z<far).astype(np.float32);
        m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9)));m=cv2.erode(m,np.ones((7,7)))
        shut=np.zeros((h,w),np.uint8)
        for p in SHUT.get(i,[]):cv2.fillPoly(shut,[np.int32([[(x-a)/(b-a)*w,(t+y*(e-t))*h] if tall else [x*w,y*h] for x,y in p])],255)
        m[shut>0]=0;m=cv2.GaussianBlur(m,(0,0),w/70);m=ss((m-.35)/.6)*(1-ss((np.arange(h)/h-low+.12)/.12))[:,None]
        if i in(4,8):   # behind the bars of the windows
            g=cv2.resize(cv2.imread(f'{d}/{i}{"-t" if tall else ""}.webp',0),(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255;g=cv2.GaussianBlur(cv2.dilate(np.maximum(g-cv2.GaussianBlur(g,(0,0),w/50),0),np.ones((5,5))),(0,0),1.2);m*=1-ss((g-.02)/.05)
        cv2.imwrite(f'{d}/{i}{"-t" if tall else ""}-sky.webp',cv2.resize(m*255,(w//2,h//2),interpolation=cv2.INTER_AREA).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,70])
