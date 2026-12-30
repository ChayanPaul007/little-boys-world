"""Lift the animals out of the straightened paintings and fill in what was behind them."""
import os; ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import cv2, numpy as np, os
from scipy.ndimage import gaussian_filter
R=ROOT+'/tools/art/work/rect/'; O=ROOT+'/tools/art/work/cut/'; os.makedirs(O,exist_ok=True)
def poly(shape,pts):
    m=np.zeros(shape[:2],np.uint8); cv2.fillPoly(m,[np.int32(pts)],255,cv2.LINE_AA); return m
def refine(im,m,band=9,it=4):
    """Snap a hand-drawn outline to the ink edge with GrabCut inside a narrow band."""
    g=np.full(m.shape,cv2.GC_BGD,np.uint8); k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*band+1,)*2)
    d=cv2.dilate(m,k); e=cv2.erode(m,k); g[d>127]=cv2.GC_PR_BGD; g[m>127]=cv2.GC_PR_FGD; g[e>127]=cv2.GC_FGD
    cv2.grabCut(im,g,None,np.zeros((1,65)),np.zeros((1,65)),it,cv2.GC_INIT_WITH_MASK)
    r=np.where((g==1)|(g==3),255,0).astype(np.uint8)
    r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); r=cv2.morphologyEx(r,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    return r
def soft(m,s=1.1): return np.clip(gaussian_filter(m.astype(np.float32)/255,s)*1.25-.12,0,1)
def save(name,im,m,pad=6):
    a=soft(m); ys,xs=np.where(a>.02); y0,y1=max(ys.min()-pad,0),min(ys.max()+pad,im.shape[0]); x0,x1=max(xs.min()-pad,0),min(xs.max()+pad,im.shape[1])
    cv2.imwrite(O+name+'.png',np.dstack([im,(a*255).astype(np.uint8)])[y0:y1,x0:x1]); print(name,x0,y0,x1-x0,y1-y0)
def fill(im,m,r=14):
    """Smooth inpaint at low resolution, then lay pastel grain from the painting back over it."""
    k=cv2.dilate(m,np.ones((r,r),np.uint8)); s=4; sm=cv2.resize(im,None,fx=1/s,fy=1/s,interpolation=cv2.INTER_AREA); km=(cv2.resize(k,(sm.shape[1],sm.shape[0]))>8).astype(np.uint8)*255
    f=cv2.inpaint(sm,km,5,cv2.INPAINT_TELEA); fb=cv2.GaussianBlur(f,(0,0),5); f=np.where(km[...,None]>0,fb,f)
    f=cv2.resize(f,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    rng=np.random.default_rng(3); n=gaussian_filter(rng.normal(size=im.shape[:2]),(1.0,2.6)); n/=n.std(); f+=n[...,None]*6
    a=gaussian_filter((k>0).astype(np.float32),4)[...,None]; a=np.maximum(a,(k>0)[...,None]*1.0)
    return np.clip(im*(1-a)+f*a,0,255).astype(np.uint8)

# elephant ---------------------------------------------------------------
im=cv2.imread(R+'elephant.png')
P=[(40,455),(62,410),(125,355),(160,315),(215,270),(290,262),(345,285),(380,315),(420,295),(480,290),(540,300),(590,318),(640,285),(700,268),(770,275),(830,315),(885,372),(918,420),(936,462),(900,495),(830,530),(760,560),(700,600),(665,630),(676,690),(664,745),(640,790),(652,836),(612,840),(590,900),(596,1010),(598,1110),(610,1180),(622,1230),(560,1236),(498,1228),(495,1186),(450,1184),(440,1190),(400,1200),(340,1200),(310,1180),(318,1110),(332,1010),(342,900),(332,820),(318,790),(262,800),(300,740),(262,650),(250,565),(200,535),(130,515),(60,480)]
M=refine(im,poly(im.shape,P),8)
gap=poly(im.shape,[(428,800),(440,810),(443,900),(444,1000),(432,1000),(424,900)]); M[gap>127]=0
cv2.imwrite(O+'elephant_mask.png',M)
def part(pts): return cv2.bitwise_and(M,poly(im.shape,pts))
earL=part([(30,250),(330,250),(385,318),(368,345),(352,400),(395,470),(422,540),(412,600),(380,615),(300,600),(200,560),(30,500)])
earR=part([(592,318),(640,255),(960,255),(960,520),(700,618),(640,650),(560,625),(556,560),(585,470),(610,400),(632,370)])
trunk=part([(428,560),(545,560),(520,700),(512,860),(520,980),(570,1000),(585,1080),(560,1150),(500,1150),(455,1110),(440,1000),(444,860),(440,700)])
save('elephant_all',im,M); save('elephant_earL',im,earL); save('elephant_earR',im,earR)
cv2.imwrite(R+'elephant_plate.png',fill(im,M,18))
# hummingbird -------------------------------------------------------------
im=cv2.imread(R+'bird.png')
B=[(605,99),(690,92),(730,70),(790,60),(850,72),(920,108),(1000,145),(1060,178),(1100,190),(1110,240),(1130,300),(1168,330),(1190,335),(1225,410),(1250,470),(1275,540),(1285,630),(1300,730),(1340,820),(1385,870),(1400,905),(1375,910),(1330,880),(1290,820),(1255,760),(1240,730),(1190,680),(1150,620),(1130,550),(1080,550),(1055,580),(1025,575),(1045,540),(980,500),(930,450),(890,380),(850,300),(815,220),(785,160),(745,125),(690,108),(605,102)]
W=[(1080,185),(1140,175),(1210,140),(1275,85),(1330,35),(1380,14),(1450,10),(1445,60),(1432,110),(1425,160),(1395,205),(1330,240),(1270,290),(1200,320),(1165,330),(1130,300),(1105,250),(1085,215)]
mb=refine(im,poly(im.shape,B),6); mb=cv2.bitwise_or(mb,poly(im.shape,[(610,99),(700,94),(700,108),(610,103)])); mw=refine(im,poly(im.shape,W),6)
mb2=mb.copy(); mb2[(mw>127)&(poly(im.shape,[(1130,0),(1500,0),(1500,330),(1175,330)])>127)]=0
save('bird_body',im,mb2); save('bird_wing',im,mw)
cv2.imwrite(R+'bird_plate.png',fill(im,cv2.bitwise_or(mb,mw),16))
fl=poly(im.shape,[(0,0),(400,0),(700,-5),(745,20),(740,130),(720,190),(640,270),(560,300),(545,240),(520,200),(505,110),(500,200),(470,330),(400,410),(330,470),(290,440),(210,380),(240,320),(200,240),(130,180),(0,120)])
save('flower',im,refine(im,fl,14))
# giraffe -----------------------------------------------------------------
im=cv2.imread(R+'giraffe.png')
G=[(662,605),(675,540),(700,480),(740,400),(768,340),(760,275),(790,262),(830,262),(850,215),(870,140),(885,75),(930,62),(950,85),(955,40),(990,5),(1040,-5),(1065,20),(1040,65),(1000,110),(985,170),(1000,225),(1050,232),(1060,265),(1075,235),(1120,180),(1200,140),(1200,230),(1165,295),(1250,315),(1350,350),(1420,385),(1505,420),(1505,1082),(1430,1050),(1360,990),(1290,910),(1230,830),(1180,750),(1130,650),(1075,560),(1010,520),(950,550),(850,575),(790,580),(770,612),(730,622),(700,605)]
mg=refine(im,poly(im.shape,G),8); save('giraffe_all',im,mg); cv2.imwrite(R+'giraffe_plate.png',fill(im,mg,16))
# deer (it is nearly black, so take the dark ink inside a loose outline) ----
im=cv2.imread(R+'deer.png'); L=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
z=poly(im.shape,[(205,950),(200,780),(340,770),(560,770),(575,860),(500,905),(420,930),(440,960),(560,970),(578,1010),(556,1040),(540,1075),(500,1052),(470,1035),(455,1085),(415,1088),(395,1010),(350,960),(300,930)])
md=((L<78)&(z>127)).astype(np.uint8)*255; md=cv2.morphologyEx(md,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); n,lab,st,_=cv2.connectedComponentsWithStats(md)
for i in range(1,n):
    if st[i,4]<160: md[lab==i]=0
save('deer_all',im,md); cv2.imwrite(R+'deer_plate.png',fill(im,md,9))
# contact sheet over magenta
def over(p,h=520):
    a=cv2.imread(p,-1).astype(np.float32); al=a[...,3:]/255; o=a[...,:3]*al+np.float32([200,60,220])*(1-al); return cv2.resize(o.astype(np.uint8),None,fx=h/o.shape[0],fy=h/o.shape[0])
cv2.imwrite(O+'_sheet.jpg',np.hstack([over(O+k+'.png') for k in ['elephant_all','elephant_earL','elephant_earR','bird_body','bird_wing','flower','giraffe_all','deer_all']]))
cv2.imwrite(O+'_plates.jpg',np.hstack([cv2.resize(cv2.imread(R+k+'_plate.png'),None,fx=620/cv2.imread(R+k+'_plate.png').shape[0],fy=620/cv2.imread(R+k+'_plate.png').shape[0]) for k in ['elephant','bird','giraffe','deer']]))
