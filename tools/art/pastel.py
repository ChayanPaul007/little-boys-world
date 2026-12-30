"""pastel.py: draws the oil-pastel scenery that is not one of the boy's own paintings."""
import os; ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import cv2, numpy as np, os, sys
from scipy.ndimage import gaussian_filter
A=ROOT+'/assets/'; R=ROOT+'/tools/art/work/rect/'; C=ROOT+'/tools/art/work/cut/'
rng=np.random.default_rng(7)
def hexc(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in (4,2,0)],np.float32)   # BGR
def noise(h,w,sy,sx,wrap=True):
    n=gaussian_filter(rng.normal(size=(h,w)).astype(np.float32),(sy,sx),mode='wrap'); return n/n.std()
def streaks(h,w,ang,l=16,t=1.1):
    """Directional pastel strokes. Horizontal strokes stay tileable."""
    if ang==0: return noise(h,w,t,l)
    d=int(np.hypot(h,w))+4; n=noise(d,d,t,l); M=cv2.getRotationMatrix2D((d/2,d/2),ang,1); return cv2.warpAffine(n,M,(d,d),flags=cv2.INTER_LINEAR)[(d-h)//2:(d-h)//2+h,(d-w)//2:(d-w)//2+w]
def tooth(h,w): return noise(h,w,.8,.8)*.65+noise(h,w,2.2,2.2)*.35
def smear(n,p=1.0): return np.sign(n)*np.abs(n)**p
def wash(h,w,stops,vert=True,wob=30):
    """Blended gradient with a wandering edge between colours."""
    y=np.linspace(0,1,h,dtype=np.float32)[:,None]+noise(h,w,40,90)*wob/1000; p=[s[0] for s in stops]; c=np.array([hexc(s[1]) for s in stops])
    return np.dstack([np.interp(y,p,c[:,i]) for i in range(3)]).astype(np.float32)
def rub(img,ang=0,amt=9,hue=5,flecks=.012,l=16):
    h,w=img.shape[:2]; s=streaks(h,w,ang,l); t=tooth(h,w); v=(s*.75+t*.5)*amt
    img=img+v[...,None]+np.dstack([noise(h,w,14,40)*hue,noise(h,w,18,30)*hue*.6,noise(h,w,12,50)*hue])
    f=np.clip((t*.7+s*.6-2.05)*1.6,0,1)[...,None]*.55
    return np.clip(img*(1-f)+(img*.35+np.float32([225,238,246])*.65)*f,0,255)
def blob(cx,cy,rx,ry,n=26,rough=.12,seed=None):
    a=np.linspace(0,2*np.pi,n,endpoint=False); k=rng.normal(size=n); k=(k+np.roll(k,1)*.6)/1.17
    return np.stack([cx+np.cos(a)*rx*(1+k*rough),cy+np.sin(a)*ry*(1+k*rough)],1)
def mask(h,w,polys,ss=2):
    m=np.zeros((h*ss,w*ss),np.uint8)
    for p in polys: cv2.fillPoly(m,[np.int32(np.asarray(p)*ss)],255)
    return cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def edge(m,rough=.32,s=1.6):
    h,w=m.shape; b=gaussian_filter(m,s); return np.clip((b-.5+tooth(h,w)*rough*.35*(1-np.abs(2*b-1)))*3.2+.5,0,1)
class Layer:
    def __init__(s,w,h): s.w,s.h=w,h; s.c=np.zeros((h,w,3),np.float32); s.a=np.zeros((h,w),np.float32)
    def put(s,col,al): 
        al=al[...,None] if al.ndim==2 else al; s.c=np.where(s.a[...,None]>0,s.c,col)*(1-al)+col*al; s.a=s.a+(1-s.a)*al[...,0]; return s
    def full(s,col): s.c=col; s.a[:]=1; return s
    def shape(s,polys,col,ang=20,amt=11,rough=.32,wrap=False,hue=4,ink=None,iw=4,sh=None):
        if wrap: polys=[np.asarray(p)+[o,0] for p in polys for o in (-s.w,0,s.w)]
        m=mask(s.h,s.w,polys); base=np.ones((s.h,s.w,3),np.float32)*(hexc(col) if isinstance(col,str) else 1)
        if not isinstance(col,str): base=wash(s.h,s.w,col)
        if sh is not None: # soft light from upper-left inside the shape
            b=gaussian_filter(m,sh); g=np.clip((np.roll(b,(int(-sh*.7),int(-sh*.7)),(0,1))-b)*2.4,-1,1); base=base*(1-np.clip(-g,0,1)[...,None]*0)+(-g)[...,None]*-0+g[...,None]*-46
        s.put(rub(base,ang,amt,hue),edge(m,rough))
        if ink: s.ink(polys,ink,iw)
        return s
    def ink(s,polys,col='#1c1411',w=4,closed=True,a=.92):
        m=np.zeros((s.h*2,s.w*2),np.uint8)
        for p in polys:
            p=np.asarray(p,np.float32)*2; n=len(p)
            for i in range(n if closed else n-1): cv2.line(m,tuple(int(v) for v in p[i]),tuple(int(v) for v in p[(i+1)%n]),255,max(1,int(w*2*(.72+.4*rng.random()))),cv2.LINE_AA)
        m=cv2.resize(m,(s.w,s.h),interpolation=cv2.INTER_AREA).astype(np.float32)/255; m=np.clip(m*(1.05+tooth(s.h,s.w)*.10),0,1)*a
        return s.put(np.ones((s.h,s.w,3),np.float32)*hexc(col),m)
    def dabs(s,pts,cols,rx,ry,rot=0,wrap=False,rough=.4):
        for k,c in enumerate(cols):
            ps=[]
            for (x,y,z) in pts[k::len(cols)]:
                b=blob(0,0,rx*z,ry*z,10,.18); q=np.deg2rad(rot+rng.normal()*22); b=b@np.array([[np.cos(q),np.sin(q)],[-np.sin(q),np.cos(q)]])+[x,y]; ps.append(b)
            s.shape(ps,c,ang=30,amt=9,rough=rough,wrap=wrap)
        return s
    def save(s,name,q=84,scale=1):
        o=np.dstack([s.c,s.a*255]) if s.a.min()<.999 else s.c; o=np.clip(o,0,255).astype(np.uint8)
        if scale!=1: o=cv2.resize(o,None,fx=scale,fy=scale,interpolation=cv2.INTER_AREA)
        cv2.imwrite(A+name+'.webp',o,[cv2.IMWRITE_WEBP_QUALITY,q]); return s
def curve(pts,n=14):
    """Catmull-Rom through points."""
    p=np.asarray(pts,np.float32); o=[]
    for i in range(len(p)-1):
        a,b,c,d=p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for t in np.linspace(0,1,n,endpoint=False): o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[p[-1]])
def ccurve(pts,n=10):
    p=np.asarray(pts,np.float32); k=len(p); o=[]
    for i in range(k):
        a,b,c,d=p[(i-1)%k],p[i],p[(i+1)%k],p[(i+2)%k]
        for t in np.linspace(0,1,n,endpoint=False): o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o)
def ridge(w,h,y,amp,waves,seed):
    r=np.random.default_rng(seed); x=np.linspace(0,w,160); v=np.zeros_like(x)
    for k,a in waves: v+=a*np.sin(2*np.pi*k*x/w+r.random()*6.28)
    return np.vstack([np.stack([x,y+v*amp],1),[[w,h+20],[0,h+20]]])
def tree(L,x,y,h,cols,trunk='#5a3527',wrap=False,ink=True,dens=1.0):
    w=h*.05; t=curve([(x-w*.4,y),(x-w*.5+h*.02,y-h*.3),(x+h*.03,y-h*.62)]); t2=curve([(x+h*.04,y-h*.62),(x+w*.9,y-h*.3),(x+w*1.3,y)])
    L.shape([np.vstack([t,t2])],trunk,ang=80,amt=12,wrap=wrap)
    for q in (-1,1): L.ink([curve([(x+h*.02,y-h*.45),(x+q*h*.12,y-h*.6),(x+q*h*.22,y-h*.74)])],trunk,max(3,h*.012),False)
    for k,c in enumerate(cols):
        ps=[blob(x+rng.normal()*h*.15,y-h*(.70+.06*k)+rng.normal()*h*.075,h*(.15-.022*k),h*(.115-.018*k),22,.13) for _ in range(int((7-k)*dens))]
        L.shape(ps,c,ang=35,amt=15,wrap=wrap,hue=6)
    pts=[(x+rng.normal()*h*.2,y-h*.76+rng.normal()*h*.12,.7+rng.random()*.7) for _ in range(int(46*dens))]
    L.dabs(pts,[cols[-1],cols[0]],h*.013,h*.009,wrap=wrap)
def grassblades(L,n,y0,y1,hmin,hmax,cols,wrap=True):
    for k,c in enumerate(cols):
        ps=[]
        for _ in range(n//len(cols)):
            x=rng.random()*L.w; y=y0+(y1-y0)*rng.random(); h=hmin+(hmax-hmin)*rng.random(); b=rng.normal()*h*.3; w=2.2+h*.035
            ps.append(np.array([(x-w,y),(x-w*.5+b*.35,y-h*.55),(x+b,y-h),(x+w*.6+b*.35,y-h*.5),(x+w,y)]))
        L.shape(ps,c,ang=70,amt=8,rough=.2,wrap=wrap)
def flower(L,x,y,r,petal,mid='#f2b52c',n=7,stem=None,wrap=False):
    if stem: L.ink([curve([(x,y),(x+rng.normal()*8,y+stem*.5),(x+rng.normal()*10,y+stem)])],'#3c6b2c',3.4,False)
    ps=[]
    for i in range(n):
        a=i/n*6.283+rng.random()*.3; b=blob(0,0,r*.56,r*.30,12,.08)@np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])+[x+np.cos(a)*r*.62,y+np.sin(a)*r*.62]; ps.append(b)
    L.shape(ps,petal,ang=20,amt=12,rough=.25,wrap=wrap); L.shape([blob(x,y,r*.34,r*.34,12,.08)],mid,rough=.25,wrap=wrap)
