"""1. Straighten the photographed paintings and crop the rhino screenshot. Pixels are only re-sampled, never repainted."""
import os; ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import cv2, numpy as np, os
S=ROOT+'/photos-originals/'; O=ROOT+'/tools/art/work/rect/'; os.makedirs(O,exist_ok=True)
Q={ # corners TL TR BR BL of the painted area, output size
'elephant':([(289,170),(1005,138),(1196,1306),(234,1362)],(1000,1500)),
'pier':([(276,243),(1026,224),(1186,1490),(186,1501)],(1000,1500)),
'moon':([(242,297),(872,290),(990,1322),(219,1376)],(1000,1520)),
'deer':([(226,52),(1024,48),(1200,1462),(75,1432)],(1000,1480)),
'bird':([(85,40),(1545,22),(1598,1055),(3,1163)],(1500,1090)),
'giraffe':([(410,440),(1260,400),(1576,1017),(307,1166)],(1500,1110))}
for k,(q,(w,h)) in Q.items():
    im=cv2.imread(S+k+'.jpg'); M=cv2.getPerspectiveTransform(np.float32(q),np.float32([(0,0),(w,0),(w,h),(0,h)]))
    cv2.imwrite(O+k+'.png',cv2.warpPerspective(im,M,(w,h),flags=cv2.INTER_LANCZOS4))
b=cv2.imread(S+'boy.png'); cv2.imwrite(O+'boy.png',b[520:2066,107:1070])
m=cv2.imread(S+'moon.jpg'); cv2.imwrite(O+'sig.png',cv2.resize(m[1365:1500,440:730],None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC))
row=[cv2.resize(cv2.imread(O+k+'.png'),None,fx=600/cv2.imread(O+k+'.png').shape[0],fy=600/cv2.imread(O+k+'.png').shape[0]) for k in ['elephant','pier','moon','deer','bird','giraffe']]
cv2.imwrite(O+'_sheet.jpg',np.hstack(row))
