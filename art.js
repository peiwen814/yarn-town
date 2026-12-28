function paint(canvas){
let c=canvas.getContext('2d'),ink='#573f40',white='#fff9df',pink='#ef876e',green='#427e60'
function b(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
function blob(x,y,r,k){for(let i=-r;i<=r;i++){let s=Math.round(Math.sqrt(r*r-i*i));b(x-s,y+i,s*2+1,1,k)}}
b(0,0,240,74,'#afe3ee')
for(let x of [8,50,114,180,220]){let y=x%17+6;blob(x,y,4,white);blob(x+6,y-2,6,white);b(x-7,y,26,4,white)}
for(let x=-10;x<270;x+=17)blob(x,58,14+x%8,'#88c6a1')
b(0,49,240,25,'#badb85')
for(let x of [7,29,53,169,208,232]){
b(x,34,4,23,ink);for(let i=0;i<3;i++)blob(x+1,37-i*6,11-i,green)
blob(x-2,29,10,'#65ab72');blob(x-4,25,6,'#9dd575')
}
for(let i=0;i<16;i++)b(118-i,58+i,12+i*2,1,'#ffe1a7')
b(90,26,59,33,ink);b(92,27,55,30,'#ffe2ac');b(134,9,8,15,ink);b(136,10,4,14,pink)
for(let i=0;i<20;i++){b(104-i,10+i,31+i*2,3,ink);if(i>0)b(105-i,10+i,29+i*2,1,i%5?pink:'#c75951')}
for(let x of [96,130]){b(x,36,13,16,ink);b(x+1,37,11,13,'#9fdae2');b(x+6,37,1,14,ink);b(x,43,12,1,ink)}
b(112,35,15,24,ink);b(114,37,11,21,green);b(122,47,2,2,white)
function ball(x,y,r,a,d){blob(x,y,r+1,ink);blob(x,y,r,a);for(let i=-r+2;i<r-1;i++)for(let j=-r;j<r;j++)if(i*i+j*j<r*r&&(i+(i+j>1?-j:j)+30)%4==0)b(x+i,y+j,1,1,d)}
ball(119,21,8,'#ffdf8c','#cf824b')
for(let i=0;i<170;i++){let x=i*73%240,y=56+i*29%18;if(Math.abs(x-120)<27)continue;b(x,y,2,1,'#85ba6c');if(i%5==0){b(x,y-3,1,4,green);b(x-1,y-4,3,2,i%2?white:pink)}}
for(let x of [63,182]){b(x-6,59,2,6,ink);b(x+3,59,2,6,ink);for(let j=-1;j<=1;j++)blob(x+j*4,55,6,white);blob(x+7,56,4,ink);b(x+8,55,1,1,white)}
ball(34,60,8,'#fea2a8','#d55c76');ball(48,62,6,'#fff1bd','#dfae71');ball(209,60,9,'#b59adb','#8361a4')
}
