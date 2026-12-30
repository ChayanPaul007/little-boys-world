"""4. Wide-screen edges: the paintings without their sun or moon, used mirrored left and right of the real one."""
import os; ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import cv2,numpy as np,os
from scipy.ndimage import gaussian_filter
R=ROOT+'/tools/art/work/rect/';A=ROOT+'/assets/'
for n,src,cs in [('moon','moon',[(287,400,62,0)]),('pier','pier',[(452,592,96,70)]),('deer','deer_plate',[(150,395,62,0)])]:
    im=cv2.imread(R+src+'.png'); h,w=im.shape[:2]; m=np.zeros((h,w),np.uint8)
    for x,y,r,_ in cs: cv2.circle(m,(x,y),r,255,-1)
    if n=='pier': m[655:]=0
    s=cv2.resize(im,(w//2,h//2),interpolation=cv2.INTER_AREA); k=(cv2.resize(m,(w//2,h//2))>40).astype(np.uint8)*255; k=cv2.dilate(k,np.ones((7,7),np.uint8)); f=cv2.inpaint(s,k,9,cv2.INPAINT_TELEA); a=gaussian_filter((k>0)*1.,5)[...,None]; a=np.maximum(a,(k>0)[...,None]); f=f*(1-a)+cv2.GaussianBlur(f,(0,0),6)*a+np.random.default_rng(2).normal(size=(h//2,w//2,1))*3*a
    cv2.imwrite(A+'side-'+n+'.webp',np.clip(f,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,80])
