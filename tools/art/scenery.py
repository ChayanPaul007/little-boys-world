"""3. Draws every pastel scene that is not one of his paintings. Run all, or name the ones you want: python3 scenery.py garden study"""
import os; ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import sys; from pastel import *; import multiprocessing as mp
W,H=1920,1300
def room():
    L=Layer(W,H).full(rub(wash(H,W,[(0,'#28504f'),(.45,'#3f7470'),(.72,'#5b8f82'),(1,'#477a72')]),24,12,6))
    # window light falling across the wall
    sh=gaussian_filter(mask(H,W,[[(690+i*190,150+j*330+i*30),(860+i*190,177+j*330+i*30),(860+i*190-20,470+j*330+i*30),(690+i*190-20,443+j*330+i*30)] for i in range(3) for j in range(2)]),9)
    L.put(rub(np.ones((H,W,3),np.float32)*hexc('#ffd48a'),24,10),sh*.58)
    L.shape([[(0,1090),(W,1090),(W,H),(0,H)]],[(0,'#8a5530'),(.85,'#a4683a'),(1,'#6f4021')],ang=0,amt=12); L.ink([[(0,1090),(W,1090)]],w=5,closed=False)
    for y in (1150,1222): L.ink([curve([(0,y),(W*.5,y+4),(W,y)])],'#5d3319',3,False,.6)
    for x in (220,760,1290,1730): L.ink([[(x,1092),(x-40,1150)]],'#5d3319',3,False,.6)
    L.save('room',80)
def lawn():
    w,h=963,1546; L=Layer(w,h).full(rub(wash(h,w,[(0,'#c3cfdc'),(.3,'#dfe6ea'),(1,'#eef0ea')],wob=60),15,11,6))
    L.shape([blob(620,130,260,60),blob(300,210,220,40)],'#f7f6ee',amt=8)
    L.shape([[(0,120),(70,128),(128,170),(140,480),(0,480)]],'#4d77b8',80,14,ink='#1c1411'); L.ink([curve([(0,98),(80,108),(140,160)]),curve([(0,140),(76,150),(132,196)])],w=4,closed=False)
    L.shape([[(300,330),(420,330),(420,560),(300,560)]],'#b8b9b4',80,10,ink='#1c1411')
    for x,y,r in [(210,430,90),(300,440,80),(420,470,90),(520,450,80)]: L.shape([blob(x,y,r,r*.7)],'#6b8f56',35,14)
    L.shape([[(0,555),(w,548),(w,705),(0,712)]],'#d98a86',0,12); L.shape([[(130,470),(310,470),(310,600),(130,600)]],'#8fa7b8',10,10,ink='#1c1411')
    L.shape([[(830,340),(948,344),(948,990),(906,992),(904,400),(830,398)]],'#e0b02f',80,12,ink='#1c1411')
    L.shape([[(0,640),(w,636),(w,780),(0,784)]],'#6fb4b6',0,13)
    for i in range(9): L.shape([[(i*112-20,612),(i*112+36,612),(i*112+36,668),(i*112-20,668)]],'#e2b43a' if i%2 else '#2a2522',10,8)
    L.shape([[(0,780),(w,772),(w,950),(0,960)]],'#e0b767',0,13)
    for r in range(4):
        for i in range(12): L.ink([ccurve([(i*90+(r%2)*45,790+r*40),(i*90+60+(r%2)*45,786+r*40),(i*90+72+(r%2)*45,812+r*40),(i*90+10+(r%2)*45,820+r*40)],5)],'#a97b36',2.4)
    L.shape([[(0,930),(w,918),(w,985),(0,1000)]],'#5f9a80',0,12,ink='#1c1411')
    L.shape([[(0,985),(w,975),(w,h),(0,h)]],[(.6,'#79a63d'),(.8,'#5c9330'),(1,'#477c28')],20,18,hue=9)
    grassblades(L,420,1010,h+10,16,46,['#8fbc4a','#4c8428','#a7cc5e','#3a6e22'],False)
    # hedge and palm
    L.shape([blob(40,600,110,130,30,.09)],'#3f7a34',40,18,ink='#1c1411')
    for x0,x1,x2 in [(30,52,64),(76,96,104)]:
        L.shape([np.vstack([curve([(x0-16,1010),(x1-13,760),(x2-9,520)]),curve([(x0+16,1010),(x1+13,760),(x2+9,520)])[::-1]])],'#d9d3bf',85,12,ink='#1c1411'); L.shape([[(x0-14,890),(x0+20,890),(x0+16,960),(x0-16,960)]],'#a6412f',10,10)
    for a in np.linspace(-172,-8,13):
        q=np.deg2rad(a); ex,ey=80+np.cos(q)*300,500+np.sin(q)*230+90*np.cos(q)**2; c=curve([(80,520),(80+np.cos(q)*140,500+np.sin(q)*190),(ex,ey)]); L.ink([c],'#4d7f2b',5,False)
        for i in range(6,len(c),2):
            d=c[i]-c[i-1]; d=d/np.hypot(*d); n=np.array([-d[1],d[0]]); 
            for s in(-1,1): L.ink([[c[i],c[i]+d*30+n*s*34]],['#6fa53c','#4c8a2c','#8fc052'][i%3],4,False)
    L.shape([blob(328,1494,36,34,20,.02)],'#2fa24a',30,12,ink='#1c1411')
    L.save('lawn',84,.8)
def rhino():
    T=lambda p:ccurve([(x*1.277-107,y*1.277-520) for x,y in p],6); w,h=963,1200; o='#1c1411'
    L=Layer(w,h); fur='#e0752f'; I=dict(ink=o,iw=6)
    L.shape([T([(710,830),(770,858),(815,900),(832,950),(822,992),(790,1004),(768,965),(733,895)])],fur,40,16,sh=16,**I)
    for c in [(742,893),(778,933),(793,980)]: L.shape([T([(c[0]-18,c[1]-16),(c[0]+14,c[1]-18),(c[0]+18,c[1]+12),(c[0]-6,c[1]+20)])],'#f3e6d2',**I)
    L.shape([T([(440,1085),(520,1130),(640,1130),(762,1080),(742,1150),(690,1205),(645,1240),(622,1280),(560,1280),(482,1296),(478,1200),(450,1160)])],'#1d55c4',75,20,sh=16,**I); L.ink([curve([(d[0]*1.277-107,d[1]*1.277-520) for d in [(600,1140),(582,1200),(566,1280)]])],w=6,closed=False)
    for s in [[(470,1340),(480,1302),(522,1290),(562,1302),(566,1336),(520,1346)],[(555,1312),(560,1268),(622,1262),(702,1290),(718,1312),(690,1322)]]: L.shape([T(s)],'#273a72',30,12,**I)
    for s in [[(470,1340),(474,1322),(520,1316),(564,1326),(566,1338),(520,1346)],[(640,1318),(650,1290),(702,1290),(718,1312),(690,1322)]]: L.shape([T(s)],'#efe9dd',30,8,**I)
    L.shape([T([(415,850),(500,880),(560,935),(600,850),(650,812),(712,824),(732,870),(772,950),(784,1020),(767,1092),(740,1110),(620,1140),(500,1140),(440,1100),(425,1000)])],'#26335f',35,16,sh=18,**I)
    L.shape([T([(436,872),(520,922),(562,945),(604,888),(668,900),(690,960),(672,1040),(610,1085),(520,1098),(438,1072)])],'#efe9dd',35,8,**I); L.shape([T([(434,874),(516,924),(560,950),(596,920),(632,962),(626,1012),(588,1056),(520,1074),(438,1056)])],'#d8432b',35,16,**I)
    L.shape([T([(440,575),(410,607),(372,606),(345,570),(352,550),(385,548),(420,558)])],fur,30,14,**I)
    L.shape([T([(436,580),(470,545),(540,528),(590,530),(625,560),(640,600),(700,630),(750,610),(775,620),(786,650),(776,700),(781,730),(760,765),(725,776),(720,800),(690,816),(640,816),(602,832),(578,880),(560,938),(500,902),(415,855),(416,760),(420,680)])],[(0,'#ee8a3a'),(.35,'#e4762f'),(1,'#c95a22')],35,18,sh=20,**I)
    L.shape([T([(661,448),(700,490),(740,545),(762,600),(752,632),(710,642),(672,622),(676,560),(672,500)])],'#c9ccc8',70,16,sh=14,**I)
    L.shape([T([(428,577),(427,520),(445,475),(480,450),(520,455),(550,490),(603,498),(609,516),(580,532),(540,531),(480,547),(442,582)])],'#2c3a70',30,14,**I); L.shape([T([(480,548),(550,492),(603,498),(609,516),(580,532),(540,531)])],'#e8792f',10,12,**I)
    L.ink([curve([(d[0]*1.277-107,d[1]*1.277-520) for d in [(424,684),(470,640),(515,604)]])],w=15,closed=False)
    L.shape([T([(514,640),(503,610),(530,575),(612,546),(634,592),(602,602),(586,632),(550,652)])],'#cfe6ee',35,8,ink=o,iw=10); L.shape([T([(520,620),(530,592),(556,596),(562,622),(545,640),(526,638)])],'#fbf8ee',**I); L.shape([T([(526,622),(536,608),(548,616),(546,632),(532,634)])],'#2f7fc4',**I)
    L.ink([curve([(d[0]*1.277-107,d[1]*1.277-520) for d in [(524,694),(545,738),(620,750),(690,742),(757,762)]])],w=7,closed=False); L.shape([T([(655,680),(668,676),(686,692),(674,700),(658,694)])],'#5a2412',**I)
    L.save('rhino',86,.8)
    A2=Layer(420,420); P=[(400,250),(330,290),(250,280),(170,230),(110,150),(98,96),(120,84),(160,130),(150,60),(180,40),(206,58),(220,120),(232,52),(264,44),(286,72),(282,140),(330,190),(410,170)]
    A2.shape([ccurve(P,6)],fur,40,16,sh=16,**I)
    for x,y in [(110,104),(178,62),(258,64)]: A2.shape([blob(x,y,20,24,12,.05)],'#f3e6d2',**I)
    A2.save('rhinoarm',86,.8)
def dawn():
    L=Layer(W,H).full(rub(wash(H,W,[(0,'#5b6fb5'),(.22,'#9c8cc4'),(.42,'#e79aa6'),(.58,'#f8b878'),(.74,'#fddc8e'),(1,'#fbe9b6')],wob=50),8,12,7))
    for x,y,rx,ry,c in [(380,250,330,34,'#f3b3b3'),(1180,170,420,30,'#e6b7cf'),(900,360,380,26,'#ffd6a4'),(1600,330,300,30,'#ffcf9a'),(200,430,300,22,'#ffe2ae')]: L.shape([blob(x,y,rx,ry,40,.22)],c,4,9,rough=.7)
    L.save('dawn',80)
    h=520; L=Layer(W,h)
    L.shape([ridge(W,h,110,1,[(1,40),(2,26),(5,8)],3)],[(.2,'#a99bc9'),(1,'#d6a9b5')],12,11); L.shape([ridge(W,h,210,1,[(1,34),(3,22),(7,6)],8)],[(.35,'#7f9f8d'),(1,'#a7bd86')],15,14)
    for i in range(16): tree(L,60+i*120+rng.normal()*25,270+rng.normal()*14,110+rng.random()*70,['#4f7f58','#6d9c5b','#93b765','#e8c06a'],wrap=True,dens=.55)
    L.shape([ridge(W,h,290,1,[(2,14),(3,10)],5)],[(.5,'#5f9a4a'),(1,'#7fb457')],12,16); L.save('dawnhill',82)
    h=460; L=Layer(W,h); L.shape([ridge(W,h,96,1,[(1,14),(2,10),(5,4)],2)],[(.15,'#86b94f'),(.5,'#5d9a3a'),(1,'#3c7a2e')],10,18,hue=8,wrap=False)
    grassblades(L,420,100,h+10,24,70,['#9ccc5c','#4f8d30','#bfe078','#356f28'])
    for i in range(46): flower(L,rng.random()*(W-80)+40,150+rng.random()*(h-190),13+rng.random()*13,['#f2646b','#ffffff','#f8c53a','#c56fd0','#ff9a4d'][i%5],stem=46)
    L.save('garden',82)
def bough():
    L=Layer(1100,430); 
    for p,wd in [([(0,20),(240,90),(520,120),(820,210)],20),([(240,90),(360,190),(430,300)],11),([(520,120),(680,90),(860,70)],11),([(100,50),(130,170),(110,280)],9)]: L.ink([curve(p)],'#5a3527',wd,False)
    pts=[(x+rng.normal()*62,y+rng.normal()*46,.7+rng.random()*.8) for x,y in [(300,120),(430,280),(520,130),(680,110),(820,200),(860,80),(120,250),(130,120),(380,200),(620,180)] for _ in range(26)]
    L.dabs(pts,['#5c9a44','#3f7a36','#88bd58'],24,12,20)
    for x,y,_ in pts[::11]: flower(L,x,y+10,15+rng.random()*8,['#f7b7c9','#ffffff','#f48ba6'][int(rng.integers(3))],n=5)
    L.save('bough',82)
def study():
    L=Layer(W,H).full(rub(wash(H,W,[(0,'#b8562f'),(.4,'#d67f3e'),(.8,'#e79a52'),(1,'#c46c35')]),26,13,8))
    cx=960
    a=np.linspace(np.pi,2*np.pi,40); arch=np.vstack([[(cx-280,840)],np.stack([cx+np.cos(a)*280,430+np.sin(a)*280],1),[(cx+280,840)]])
    fr=np.vstack([[(cx-316,872)],np.stack([cx+np.cos(a)*316,430+np.sin(a)*316],1),[(cx+316,872)]]); L.shape([fr],'#7d4526',80,12,ink='#1c1411',iw=5)
    m=mask(H,W,[arch]); sky=rub(wash(H,W,[(0,'#7cc4e8'),(.38,'#bfe6ef'),(.6,'#fff2c6'),(1,'#fff2c6')]),10,10,6); L.put(sky,edge(m)); S=Layer(W,H); S.shape([ridge(W,H,700,1,[(5,14),(9,8)],4)],'#77ae5e',12,14)
    for x in (760,860,1080,1180): tree(S,x,740,170,['#4d8a4a','#6fa850','#a6c95c'],dens=.7)
    S.shape([blob(820,330,90,26),blob(1090,270,110,28)],'#ffffff',5,6); L.put(S.c,S.a*edge(m))
    for q in [[(cx-8,150),(cx+8,150),(cx+8,840),(cx-8,840)],[(cx-280,500),(cx+280,500),(cx+280,516),(cx-280,516)]]: L.shape([q],'#7d4526',80,8,ink='#1c1411',iw=3)
    glow=gaussian_filter(mask(H,W,[[(700,300),(1220,300),(1760,1300),(400,1300)]]),80); L.put(np.ones((H,W,3),np.float32)*hexc('#ffe9a8'),glow*.34)
    # shelves either side, close enough for a phone screen
    for sx,ex in [(120,600),(1320,1800)]:
        for y in (330,600):
            x=sx+14
            while x<ex-40:
                bw=22+rng.random()*30; bh=110+rng.random()*80; L.shape([[(x,y-bh),(x+bw,y-bh),(x+bw,y),(x,y)]],['#2f6f9f','#e8c04a','#a8322c','#3b8a6b','#efe3c7','#6a4a93'][int(rng.integers(6))],80,12,ink='#1c1411',iw=3); L.ink([[(x+4,y-bh*.75),(x+bw-4,y-bh*.75)]],'#f6ead0',4,False); x+=bw+3
            L.shape([[(sx,y),(ex,y),(ex,y+24),(sx,y+24)]],'#7d4526',0,12,ink='#1c1411',iw=4)
    L.save('study',80)
    h=430; L=Layer(W,h); L.shape([[(0,24),(W,24),(W,h),(0,h)]],[(0,'#a9683a'),(.3,'#8c5029'),(1,'#5b3018')],0,18); L.ink([[(0,24),(W,24)]],w=6,closed=False)
    for y in (90,170,260): L.ink([curve([(0,y),(500,y+9),(1200,y-6),(W,y)])],'#5d3319',3,False,.5)
    L.save('desk',80)
    L=Layer(760,300)
    L.shape([ccurve([(20,250),(60,40),(230,14),(380,60),(530,14),(700,40),(740,250),(560,236),(380,286),(200,236)],8)],'#8a2f2a',10,12,ink='#1c1411',iw=5)
    for s in (0,1):
        P=[(40,232),(74,30),(230,6),(378,50),(379,262),(210,216)]; P=[(760-x if s else x,y) for x,y in P]; L.shape([curve(P+[P[0]],8)],'#f7efdc',5,7,ink='#1c1411',iw=4)
        for i in range(6): x0,x1=(106,334); q=[(x0-i*6,60+i*24),(220,36+i*25),(x1,68+i*28)]; q=[(760-x if s else x,y) for x,y in q]; L.ink([curve(q)],'#9b8a70',2.6,False,.7)
    L.save('book',84)
    L=Layer(420,420)
    y=410
    for w0,h0,c in [(330,58,'#2f6f9f'),(290,48,'#e0a93a'),(310,54,'#3b8a6b'),(250,44,'#a8322c')]:
        x=210-w0/2+rng.normal()*12; L.shape([[(x,y-h0),(x+w0,y-h0),(x+w0,y),(x,y)]],c,0,14,ink='#1c1411',iw=5); L.shape([[(x+w0-26,y-h0+8),(x+w0,y-h0+8),(x+w0,y-8),(x+w0-26,y-8)]],'#f3e9d2',0,6,ink='#1c1411',iw=3); y-=h0
    L.shape([ccurve([(210,y-92),(262,y-60),(250,y-6),(210,y),(170,y-6),(158,y-60)])],'#d8412f',40,16,ink='#1c1411',iw=5,sh=12); L.ink([curve([(210,y-88),(214,y-110),(232,y-122)])],'#5a3527',7,False); L.shape([ccurve([(216,y-104),(252,y-128),(262,y-104),(236,y-96)])],'#5c9a44',30,10,ink='#1c1411',iw=3)
    L.save('books',84)
def doodles():
    c='#fff6df'; 
    def sk(n,w,h,fills,lines):
        L=Layer(w,h)
        for p,col in fills: L.shape([ccurve(p,8)],col,30,18,rough=.7)
        for p,cl in lines: L.ink([(ccurve if cl else curve)(p,8)],'#fff6df',7,cl)
        L.save(n,84)
    whale=[(40,150),(90,80),(200,50),(310,80),(370,150),(430,130),(470,80),(500,60),(498,110),(560,96),(510,150),(440,190),(340,226),(200,236),(90,214)]
    sk('d_whale',580,260,[(whale,'#3a86c8')],[(whale,True),([(60,170),(150,196),(260,200),(330,180)],False),([(120,130),(128,122),(136,130)],False),([(200,48),(190,20),(168,10)],False),([(200,48),(206,18),(232,8)],False),([(230,200),(260,240),(300,206)],False)])
    rk=[(110,16),(160,90),(166,200),(110,226),(54,200),(60,90)]; sk('d_rocket',220,330,[(rk,'#e2503c'),([(80,236),(110,310),(140,236)],'#f8c53a')],[(rk,True),([(110,92),(132,114),(110,138),(88,114)],True),([(58,150),(18,214),(58,204)],False),([(162,150),(202,214),(162,204)],False),([(82,238),(96,280),(110,310),(124,280),(138,238)],False)])
    pl=[(150,40),(212,66),(222,128),(172,176),(110,170),(76,120),(92,62)]; sk('d_planet',300,220,[(pl,'#f0a63a')],[(pl,True),([(70,128),(14,160),(60,176),(180,142),(280,84),(286,56),(218,76)],False),([(96,84),(150,92),(210,76)],False)])
    st=[(70,8),(88,52),(134,56),(98,86),(110,132),(70,106),(30,132),(42,86),(6,56),(52,52)]
    L=Layer(140,140); L.shape([st],'#ffd34e',30,14,rough=.6); L.ink([st],'#fff6df',6); L.save('d_star',84)
    di=[(30,110),(20,70),(60,40),(110,56),(118,110),(150,130),(230,120),(300,160),(370,250),(300,220),(262,226),(262,292),(228,292),(222,240),(160,240),(156,292),(122,292),(118,226),(92,180),(84,120)]; sk('d_dino',390,310,[(di,'#58a65c')],[(di,True),([(50,64),(56,60),(58,68)],False),([(26,96),(50,98),(70,90)],False)])
def reef():
    h=460; L=Layer(W,h); L.shape([ridge(W,h,300,1,[(1,30),(3,16)],3)],[(.5,'#2f7f9a'),(1,'#1b5a7c')],12,16)
    for i in range(26):
        x=rng.random()*W; k=i%4; y=h-20-rng.random()*60
        if k==0:
            for j in range(5): L.shape([curve([(x+j*16-8,y),(x+j*22-30+rng.normal()*14,y-110),(x+j*26-40,y-210-rng.random()*70),(x+j*22-18,y-110),(x+j*16+8,y),(x+j*16-8,y)],8)],['#2f9a78','#57b98a'][j%2],80,16,wrap=True)
        elif k==1:
            for j in range(9): a=-90+(j-4)*17+rng.normal()*5; q=np.deg2rad(a); L.ink([curve([(x,y),(x+np.cos(q)*50,y+np.sin(q)*70),(x+np.cos(q)*90,y+np.sin(q)*140)])],['#f0705c','#e2503c'][j%2],15,False)
        elif k==2: L.shape([blob(x,y-20,60,50,24,.07)],'#f2a4b8',30,18,wrap=True,sh=10); L.dabs([(x+rng.normal()*26,y-24+rng.normal()*20,1) for _ in range(16)],['#c9607e'],5,4,wrap=True)
        else: L.shape([blob(x,y,90,50,20,.12)],'#4b6e93',20,16,wrap=True,sh=12)
    L.shape([ridge(W,h,400,1,[(2,16),(5,8)],9)],[(.8,'#e8cf94'),(1,'#d2b377')],8,14); L.save('reef',82)
    for n,a,b in [('fish1','#f58a2c','#fff2dd'),('fish2','#f7c93c','#2f6fd0')]:
        L=Layer(240,150); B=[(14,76),(60,34),(120,24),(172,56),(222,22),(214,76),(224,130),(172,98),(120,126),(60,116)]; P=ccurve(B,8); L.shape([P],a,20,14,ink='#1c1411',iw=4,sh=8)
        m=mask(150,240,[P]); T=Layer(240,150); T.shape([[(80,0),(104,0),(98,150),(76,150)],[(138,0),(154,0),(152,150),(136,150)]],b,80,10); L.put(T.c,T.a*m); L.ink([P],'#1c1411',4)
        L.shape([blob(48,66,8,8,10,.02)],'#ffffff',ink='#1c1411',iw=2); L.shape([blob(46,67,4,4,8,.02)],'#1c1411'); L.save(n,84)
def day():
    L=Layer(W,H).full(rub(wash(H,W,[(0,'#2f86cf'),(.3,'#58aee3'),(.6,'#a7dbee'),(.8,'#e8f4dc'),(1,'#f3f2cf')],wob=50),10,13,7))
    for cx,cy,s in [(300,300,1.2),(900,180,.9),(1400,340,1.35),(1800,170,.8),(640,470,.7)]:
        for c,dy,k in [('#c4d9ea',26,1),('#e9f1f4',8,.94),('#ffffff',-10,.8)]: L.shape([blob(cx+x*s,cy+(y+dy)*s,rx*s*k,ry*s*k,24,.09) for x,y,rx,ry in [(-150,20,90,40),(-60,-20,100,66),(50,-34,110,76),(150,12,100,46)]],c,20,9,rough=.6)
    L.save('day',80)
    h=560; L=Layer(W,h); L.shape([ridge(W,h,120,1,[(1,60),(2,34),(5,8)],1)],[(.1,'#7fb7b2'),(1,'#a5cf8c')],14,14); L.shape([ridge(W,h,230,1,[(1,50),(3,26),(7,6)],6)],[(.3,'#6fae5c'),(1,'#93c763')],16,17)
    for i in range(12): tree(L,90+i*160+rng.normal()*30,320+rng.normal()*20,120+rng.random()*60,['#2f7440','#4a9446','#7dba4e'],wrap=True,dens=.6)
    L.shape([ridge(W,h,360,1,[(2,26),(3,14)],2)],[(.55,'#4f9a3c'),(1,'#74b649')],14,18); L.save('hills',82)
    h=620; L=Layer(W,h)
    for i,(x,s) in enumerate([(150,470),(560,380),(980,520),(1330,400),(1700,480)]): tree(L,x,h-60,s,[['#2b6e3b','#43903f','#76b948','#c4dc62'],['#7a4a8c','#b0609c','#e58fae','#ffd0c0'],['#2b6e3b','#4f9a43','#93c94f','#ffe07a']][i%3],wrap=True)
    L.save('trees',80,.85)
    h=420; L=Layer(W,h); L.shape([ridge(W,h,70,1,[(1,10),(2,8)],2)],[(.1,'#8cc84a'),(.45,'#57a035'),(1,'#2f7429')],8,20,hue=8); grassblades(L,560,80,h+10,26,84,['#a9d95a','#4a922f','#c9ea7c','#2f7429'])
    for i in range(40): flower(L,rng.random()*(W-80)+40,130+rng.random()*(h-170),11+rng.random()*13,['#ffffff','#f8c53a','#f2646b','#8f7be0'][i%4],stem=50)
    L.save('meadow',82)
def fore():
    h=300; L=Layer(W,h); L.shape([ridge(W,h,150,1,[(1,16),(3,10)],4)],[(.4,'#e8e8e8'),(1,'#9a9a9a')],8,24,hue=0); grassblades(L,360,150,h+16,50,150,['#ffffff','#cfcfcf','#ababab','#e4e4e4']); L.save('fore',82)
def tools():
    w,h=1100,1500; L=Layer(w,h).full(np.clip(np.ones((h,w,3),np.float32)*hexc('#f6f0e2')+(tooth(h,w)*3.2+noise(h,w,60,60)*2.4)[...,None],0,255)); L.save('page',82)
    L=Layer(960,140)
    L.shape([ccurve([(210,48),(560,40),(900,60),(944,70),(900,80),(560,100),(210,92)])],'#c8452e',0,18,ink='#1c1411',iw=5,sh=8); L.shape([[(150,40),(214,46),(214,94),(150,100)]],'#c9ccc8',80,14,ink='#1c1411',iw=5)
    L.shape([ccurve([(154,40),(100,30),(40,52),(4,74),(44,92),(100,110),(154,100)])],'#3a2a22',0,24,ink='#1c1411',iw=4); L.shape([ccurve([(70,40),(30,58),(4,74),(34,88),(74,102),(62,72)])],'#ffffff',0,14); L.save('brush',86)
    L=Layer(420,420); L.shape([blob(210,210,170,150,34,.12)],'#ffffff',28,20,rough=1.2,hue=0); L.dabs([(210+rng.normal()*120,210+rng.normal()*110,.6+rng.random()) for _ in range(16)],['#ffffff'],12,9); L.save('dab',82)
    for n,c in [('treeA',['#0f6f63','#1f9a7c','#6fc26a','#e6e25e']),('treeB',['#8a2f6b','#c9447a','#f07f8d','#ffd08a'])]:
        L=Layer(520,620); tree(L,260,606,560,c); L.save(n,82,.9)
    L=Layer(620,280)
    for c,dy,k in [('#b9b6e6',26,1),('#e6dff4',6,.94),('#ffffff',-12,.8)]: L.shape([blob(x,y+dy,rx*k,ry*k,24,.09) for x,y,rx,ry in [(150,170,110,50),(260,120,120,80),(390,110,120,80),(490,165,100,54)]],c,20,9,rough=.7)
    L.save('cloud',82)
    for n,c,m,k in [('bloomA','#e23b2e','#f8c53a',8),('bloomB','#f3b52e','#5a2d1c',12),('bloomC','#7c62d6','#ffe07a',6)]:
        L=Layer(240,420); L.ink([curve([(120,110),(112,250),(124,414)])],'#2c7a45',9,False); 
        for s in (-1,1): L.shape([ccurve([(118,300),(118+s*50,250),(118+s*84,262),(118+s*52,306)])],'#3d9a54',30,14,ink='#1c1411',iw=3)
        r=84; ps=[]
        for i in range(k): a=i/k*6.283; ps.append(blob(0,0,r*.60,r*(2.1/k),14,.06)@np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])+[120+np.cos(a)*r*.62,108+np.sin(a)*r*.62])
        L.shape(ps,c,20,16); L.ink(ps,w=3.4); L.shape([blob(120,108,r*.34,r*.34,16,.05)],m,ink='#1c1411',iw=4); L.save(n,84)
def pandal():
    w,h=1080,1440; s=.8; L=Layer(w,h).full(rub(wash(h,w,[(0,'#1c1730'),(1,'#2a1f3c')]),20,8,5)); I=dict(ink='#1c1411',iw=4)
    L.shape([[(310,0),(640,0),(690,180),(370,75)]],'#f58a86',60,16,**I); L.shape([[(750,0),(1000,0),(1006,130),(812,196)]],'#e7cf84',80,14,**I)
    for x0,x1,y0,y1,yb in [(0,790,40,220,1060),(790,1080,220,120,1000)]:
        n=7 if x0==0 else 3
        for i in range(n):
            a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n; ya,yb2=y0+(y1-y0)*i/n,y0+(y1-y0)*(i+1)/n; L.shape([[(a,ya),(b+2,yb2),(b+2,yb),(a,yb)]],['#ee8fbe','#e3c9c4'][i%2],84,16,hue=7)
            for k in range(8):
                fy=ya+120+k*105+(i%2)*50; fx=(a+b)/2+rng.normal()*6
                if fy<yb-60: L.ink([[(fx,fy),(fx+3,fy+46)]],'#3d5a2c',3.4,False); flower(L,fx,fy,17,'#f5b62e','#4a2616',11)
    for a,b,y,d,c in [(0,300,70,190,'#f3a6cc'),(280,560,120,210,'#ecd3cb'),(540,790,190,170,'#f3a6cc'),(790,960,210,120,'#f3a6cc'),(940,1080,170,130,'#ecd3cb')]:
        q=np.linspace(0,1,24); low=np.stack([a+(b-a)*q,y+30+np.sin(q*np.pi)*d],1); L.shape([np.vstack([[(a,y-30),(b,y-30+(20 if a<700 else -20))],low[::-1]])],c,30,18,hue=7); L.ink([low],'#fbf3e4',13,False); L.ink([low+[0,9]],'#b98a90',3,False,.6)
        for k in (.3,.55,.8): L.ink([np.stack([a+(b-a)*q,y+10+np.sin(q*np.pi)*d*k],1)],'#d678a4',3,False,.55)
    L.shape([[(0,1040),(w,980),(w,h),(0,h)]],[(.68,'#6e1a26'),(1,'#8c2230')],6,18,hue=8)
    for r in range(6):
        for i in range(9): x,y=i*150+(r%2)*75-40,1080+r*66; L.ink([ccurve([(x,y),(x+44,y-26),(x+96,y),(x+96,y+34),(x+44,y+58),(x,y+34)],3)],'#c98a3a',3,True,.6)
    L.save('pandal',82)
def pictures():
    for k in ['elephant','pier','moon','deer','bird','giraffe']: cv2.imwrite(A+'art-'+k+'.webp',cv2.imread(R+k+'.png'),[cv2.IMWRITE_WEBP_QUALITY,88])
    for k in ['elephant','bird','giraffe','deer']: im=cv2.imread(R+k+'_plate.png'); cv2.imwrite(A+'plate-'+k+'.webp',cv2.resize(im,None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,82])
    fl=cv2.imread(C+'flower.png',-1); hv=cv2.cvtColor(fl[...,:3],cv2.COLOR_BGR2HSV); red=(((hv[...,0]<18)|(hv[...,0]>160))&(hv[...,1]>70)).astype(np.uint8)*255; red=cv2.morphologyEx(cv2.morphologyEx(red,cv2.MORPH_CLOSE,np.ones((11,11),np.uint8)),cv2.MORPH_OPEN,np.ones((9,9),np.uint8)); fl[...,3]=np.minimum(fl[...,3],np.clip(gaussian_filter(red.astype(np.float32),1.2)*1.1,0,255)).astype(np.uint8); cv2.imwrite(C+'flower.png',fl)
    for k in ['elephant_all','bird_body','bird_wing','giraffe_all','deer_all','flower']: cv2.imwrite(A+'cut-'+k.split('_all')[0].replace('_','-')+'.webp',cv2.imread(C+k+'.png',-1),[cv2.IMWRITE_WEBP_QUALITY,86])
    cv2.imwrite(A+'photo-boy.jpg',cv2.imread(R+'boy.png'),[cv2.IMWRITE_JPEG_QUALITY,94]); 
    t=(tooth(512,512)*.6+streaks(512,512,0,9,1.2)*.4); t=(t-t.min())/(t.max()-t.min()); t=np.clip((t-.5)*1.5+.5,0,1); cv2.imwrite(A+'tooth.webp',(t*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
    # his signature: "Saikat" and the line under it, straightened to run level
    s=cv2.imread(R+'sig.png'); g=cv2.cvtColor(s,cv2.COLOR_BGR2GRAY).astype(np.float32); bg=gaussian_filter(g,60); a=np.clip((bg-g-38)/55,0,1); m=np.zeros(a.shape,np.uint8); cv2.fillPoly(m,[np.int32([(70,300),(110,240),(480,40),(570,40),(690,100),(665,140),(560,205),(405,305),(180,480),(60,470)])],1); a*=m
    M=cv2.getRotationMatrix2D((370,270),-31,1.15); M[:,2]+=[60,-20]; a=cv2.warpAffine(a,M,(860,420)); ys,xs=np.where(a>.2); a=a[max(ys.min()-12,0):ys.max()+12,max(xs.min()-12,0):xs.max()+12]; print('sig',a.shape)
    cv2.imwrite(A+'signature.png',np.dstack([np.full(a.shape+(3,),255,np.uint8),(a*255).astype(np.uint8)]))
if __name__=='__main__':
    os.makedirs(A,exist_ok=True); F=[room,lawn,rhino,dawn,bough,study,doodles,reef,day,fore,tools,pandal,pictures]
    if len(sys.argv)>1: F=[f for f in F if f.__name__ in sys.argv[1:]]
    ps=[mp.Process(target=f) for f in F]; sem=4
    for i in range(0,len(ps),sem):
        for p in ps[i:i+sem]: p.start()
        for p in ps[i:i+sem]: p.join()
