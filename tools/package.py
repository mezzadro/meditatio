"""Build every deliverable: web zip, portable Windows zip, Windows installer. Needs only Python and Windows."""
import os, shutil, struct, subprocess, sys, zipfile, zlib
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = lambda *p: os.path.join(root, *p)
subprocess.check_call([sys.executable, J("tools", "build.py")])
CSC = r"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
# icon: seated figure inside a dithered halo, drawn on a 32x32 grid
K,G,S,W,O = (10,10,12,255),(61,90,69,255),(196,201,205,255),(242,242,240,255),(217,155,38,255); px=[[K]*32 for _ in range(32)]
BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
for y in range(32):
    for x in range(32):
        d=((x-15.5)**2+(y-14)**2)**.5
        if d<14 and BAY[(y&3)*4+(x&3)]<(16-d): px[y][x]=O
def r(x,y,w,h,c):
    for j in range(y,y+h):
        for i in range(x,x+w): px[j][i]=c
r(4,22,24,7,K); r(9,12,14,12,K); r(11,3,10,10,K); r(5,23,22,5,G); r(10,13,12,11,G); r(12,4,8,8,S); r(13,9,6,6,W); r(13,7,2,1,K); r(17,7,2,1,K); r(7,22,4,2,S); r(21,22,4,2,S)
def png(n):
    s=n//32; raw=b"".join(b"\0"+b"".join(bytes(px[y//s][x//s]) for x in range(n)) for y in range(n))
    c=lambda t,d: struct.pack(">I",len(d))+t+d+struct.pack(">I",zlib.crc32(t+d))
    return b"\x89PNG\r\n\x1a\n"+c(b"IHDR",struct.pack(">IIBBBBB",n,n,8,6,0,0,0))+c(b"IDAT",zlib.compress(raw,9))+c(b"IEND",b"")
sizes=[32,64,256]; imgs=[png(n) for n in sizes]; off=6+16*len(sizes); ico=struct.pack("<HHH",0,1,len(sizes))
for n,d in zip(sizes,imgs): ico+=struct.pack("<BBBBHHII",n%256,n%256,0,0,1,32,len(d),off); off+=len(d)
open(J("native","icon.ico"),"wb").write(ico+b"".join(imgs))
# version stamp for both executables; a letter suffix becomes the fourth number (0.0.3-a = 0.0.3.1)
version=open(J("VERSION"),encoding="utf-8-sig").read().strip().lstrip("v"); num,_,suf=version.partition("-"); four=num+"."+str(ord(suf)-96 if suf else 0)
VER=J("dist","Version.cs"); A="[assembly: System.Reflection.Assembly"
open(VER,"w").write(A+f'Version("{four}")]\n'+A+f'FileVersion("{four}")]\n'+A+f'InformationalVersion("{version}")]\nstatic class Ver {{ public const string Text = "{version}"; }}\n')
win=J("dist","windows"); os.makedirs(os.path.join(win,"game"),exist_ok=True)
for f in os.listdir(J("native","webview2")): shutil.copy(J("native","webview2",f),win)
shutil.copy(J("dist","web","index.html"),os.path.join(win,"game","index.html"))
open(os.path.join(win,"LEGGIMI.txt"),"wb").write(open(J("native","LEGGIMI.txt"),"rb").read().replace(b"@VERSION@",version.encode())); shutil.copy(J("native","THIRD_PARTY.txt"),win); shutil.copy(J("native","itch.toml"),os.path.join(win,".itch.toml"))
open(os.path.join(win,"Meditatio.exe.config"),"w").write('<?xml version="1.0"?><configuration><startup><supportedRuntime version="v4.0" sku=".NETFramework,Version=v4.6.2"/></startup></configuration>')
FW=os.path.dirname(CSC); base=[CSC,"/nologo","/target:winexe","/platform:x64","/optimize+","/win32icon:"+J("native","icon.ico"),"/r:System.Windows.Forms.dll","/r:System.Drawing.dll"]
subprocess.check_call(base+["/out:"+os.path.join(win,"Meditatio.exe"),"/r:"+J("native","webview2","Microsoft.Web.WebView2.Core.dll"),"/r:"+J("native","webview2","Microsoft.Web.WebView2.WinForms.dll"),J("native","Meditatio.cs"),VER])
def zipdir(src,out):
    if os.path.exists(out): os.remove(out)
    with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for d,_,fs in os.walk(src):
            for f in sorted(fs): p=os.path.join(d,f); z.write(p,os.path.relpath(p,src).replace(os.sep,"/"))
zipdir(J("dist","web"),J("dist","meditatio-web.zip")); zipdir(win,J("dist","meditatio-windows.zip"))
subprocess.check_call(base+["/out:"+J("dist","Meditatio-Setup.exe"),"/r:System.IO.Compression.dll","/r:System.IO.Compression.FileSystem.dll","/res:"+J("dist","meditatio-windows.zip")+",payload.zip",J("native","Setup.cs"),VER])
os.remove(VER)
for f in ("meditatio-web.zip","meditatio-windows.zip","Meditatio-Setup.exe"): print(f, os.path.getsize(J("dist",f)))
