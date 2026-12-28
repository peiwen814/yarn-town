paint(document.querySelector('canvas'))
const $=s=>document.querySelector(s),key='yarn-town.v1',money=x=>'$'+x.toFixed(2),g=x=>+x.toFixed(5),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),blank=()=>({id:'',name:'',price:'',weight:'',use:''}),fresh=()=>({name:'',lines:[blank()],loss:0,zip:7,thread:1,parts:0,pack:2,misc:5,min:60,wage:200,markup:20,rate:0,fixed:0,sale:299})
let db={draft:fresh(),items:[],log:[]},page=0,timer,raw
function toast(s){$('#notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',3000)}
try{raw=localStorage.getItem(key);if(raw)db=JSON.parse(raw)}catch{$('#status').textContent='無法讀取本機資料'}
function save(){try{if(localStorage.getItem(key)!==raw){alert('其他頁面已更新，請重新整理');location.reload();return}let s=JSON.stringify(db);localStorage.setItem(key,s);raw=s}catch{$('#status').textContent='未儲存，請匯出備份';toast('儲存失敗，請先匯出備份')}}
const item=id=>db.items.find(x=>x.id===id),today=()=>new Date().toLocaleDateString('sv-SE'),btn=(t,fn,c='mini')=>'<button class="'+c+'" onclick="'+fn+'">'+t+'</button>',pair=(t,v)=>'<p class=row><span>'+t+'</span><b>'+v+'</b></p>',hero=(a,b,c,d)=>'<div class="hero row"><div><small>'+a+'</small><b>'+b+'</b></div><div><small>'+c+'</small><b>'+d+'</b></div></div>'
function field(k,t,obj=db.draft,i='',type='number'){return '<label>'+t+'<input type="'+type+'" '+(type==='number'?'min="0" step="any" inputmode="decimal"':'')+' id="f'+i+k+'" value="'+esc(obj[k])+'" '+(obj===purchase?'oninput="purchase[this.dataset.k]=this.value" data-k="'+k+'"':'oninput="edit(this,\''+k+'\',\''+i+'\')"')+'></label>'}
function edit(el,k,i){(i===''?db.draft:db.draft.lines[i])[k]=el.value;save();calc()}
function fields(list){return '<div class=grid>'+list.map(([k,t])=>field(k,t)).join('')+'</div>'}
let purchase
function options(id){return db.items.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===id?'selected':'')+'>'+esc(x.name)+' · '+g(x.qty)+'g</option>').join('')}
function show(p=page){
if(page!==p)scrollTo(0,0);page=p
$('nav').innerHTML=['作品試算','毛線庫存','製作紀錄','我的小鎮'].map((t,i)=>btn('<svg viewBox="0 0 24 24"><path d="'+['M5 2H19V22H5Z M8 6H16V9H8Z M8 13H10M14 13H16M8 17H10M14 17H16','M3 8L12 3L21 8V18L12 22L3 18Z M3 8L12 13L21 8M12 13V22','M5 3H20V21H5ZM3 8H7M3 16H7M10 8H17M10 12H17M10 16H15','M2 11L12 2L22 11M5 9V21H19V9M10 21V14H14V21'][i]+'"/></svg>'+t,'show('+i+')',i===p?'active':'')).join('')
$('main').innerHTML=[draftView,stock,historyView,settings][p]();if(!p)calc()
}
function change(fn){fn();save();show()}
function selectLine(i,id){change(()=>db.draft.lines[i].id=id)}
function draftView(){let d=db.draft
return '<div id=summary></div><section><div class=row><h3>作品試算</h3>'+btn('＋ 新作品','resetDraft()')+'</div>'+field('name','作品名稱',d,'','text')+
d.lines.map((l,i)=>'<div class=line><div class=row><b><i class=dot style="background:'+['#eb9582','#81b8c8','#d6ae60'][i%3]+'"></i>線材 '+(i+1)+'</b>'+(d.lines.length>1?btn('移除','change(()=>db.draft.lines.splice('+i+',1))'):'')+'</div><select aria-label="選擇線材" onchange="selectLine('+i+',this.value)"><option value="">手動輸入價格</option>'+options(l.id)+'</select>'+(l.id?'<small>庫存均價 '+item(l.id).avg.toFixed(4)+' 元／g</small>':field('name','線材名稱或色號',l,i,'text')+'<div class=grid>'+field('price','每卷價格（元）',l,i)+field('weight','每卷重量（g）',l,i)+'</div>')+'<div class=row>'+field('use','實際用量（g）',l,i)+'<b id=l'+i+'></b></div></div>').join('')+btn('＋ 新增一款毛線','change(()=>db.draft.lines.push(blank()))','add')+'<p><small>常用線材可先到「毛線庫存」記進貨，再從上方選用。</small></p></section>'+
'<section><details><summary>配件、耗損與雜支</summary>'+fields([['loss','額外耗損 %'],['zip','拉鍊'],['thread','縫線'],['parts','五金與裝飾'],['pack','包裝'],['misc','其他雜支']])+'<small>耗損只加計成本。庫存依實際用量扣重，若已含線頭請填 0%。</small></details></section>'+
'<section><h3>工時與售價</h3>'+fields([['sale','試賣價（元）'],['min','製作時間（分）'],['wage','時薪（元）'],['markup','成本加成 %'],['rate','通路抽成 %'],['fixed','固定手續費']])+'<div class=row>'+['現金','LINE Pay','蝦皮'].map((t,i)=>btn(t,'change(()=>db.draft.rate='+[0,2.31,7][i]+')')).join('')+'</div><small>費率為試算值，可自行修改。</small></section><section id=result></section>'+btn('完成作品並記錄用量','finish()','main')}
function resetDraft(){if(confirm('清除目前草稿？庫存和製作紀錄會保留。'))change(()=>db.draft=fresh())}
function calc(){
let d=db.draft,Y=0,G=0,need={},error='',v={}
for(let k in fresh())if(!['name','lines'].includes(k)){v[k]=+d[k];if(!(v[k]>=0&&Number.isFinite(v[k])))error='請填寫有效的非負數'}
let lines=d.lines.map((l,i)=>{
let x=item(l.id),u=+l.use,a=x?x.avg:+l.price/+l.weight
if(!Number.isFinite(a))a=0
if(u<0||!Number.isFinite(u)||(!x&&u>0&&(l.price===''||+l.price<0||!(+l.weight>0))))error='請檢查每款線的價格、重量和用量'
if(x&&u)need[x.id]=(need[x.id]||0)+u
G+=u;Y+=u*a;$('#l'+i).textContent=money(u*a)
return {name:x?x.name:l.name||'手動線材',u,a}
})
let {zip,thread,parts,pack,misc,min,wage,markup,rate,fixed,sale,loss}=v
if(!G)error='填入線材價格與用量後，即可查看建議售價。';if(rate>=100)error='抽成率需小於 100%'
let material=Y*(1+loss/100)+zip+thread+parts+pack,base=material+misc,labor=min*wage/60,total=base+labor,r=1-rate/100,rec=(total*(1+markup/100)+fixed)/r,net=sale*r-fixed-base
if(!Number.isFinite(rec))error='請檢查數值'
$('#summary').innerHTML=hero('毛線成本 · '+g(G)+' g',error?'—':money(Y*(1+loss/100)),'建議售價',error?'—':money(rec))
$('#result').innerHTML=error?esc(error):'<h3>每件收益</h3>'+[['毛線原始成本',Y],['平均每克（未含耗損）',G?Y/G:0],['材料含耗損',material],['材料與雜支',base],['人工',labor],['含人工總成本',total],['通路費用',sale*rate/100+fixed],['含人工損益兩平價',(total+fixed)/r],['建議售價',rec],['未扣人工收益',net],['扣除人工後利潤',net-labor]].map(([k,x])=>pair(k,money(x))).join('')+pair('每小時收益',min?money(net*60/min):'—')+pair('利潤率',sale?((net-labor)*100/sale).toFixed(1)+'%':'—')+'<details><summary>比較不同售價</summary><table><tr><th>售價<th>每小時收益<th>扣人工後利潤</tr>'+[149,199,249,269,299,329,359,399,449,499].map(p=>'<tr><td>'+p+'<td>'+(min?money((p*r-fixed-base)*60/min):'—')+'<td>'+money(p*r-fixed-total)+'</tr>').join('')+'</table></details>'
return {error,G,lines,need,total,rec,profit:net-labor,base}
}
function finish(){
let z=calc(),d=db.draft
if(z.error||!d.name.trim()||d.lines.some(l=>!(+l.use>0)))return alert(z.error||'請填作品名稱和每款線的用量')
let msg=''
for(let [id,q] of Object.entries(z.need)){let x=item(id);if(q>x.qty+1e-8)return alert(x.name+' 庫存不足，請先補貨');msg+='\n'+x.name+' −'+g(q)+'g'}
if(confirm('儲存「'+d.name+'」？只扣庫存選取的線材。'+msg))change(()=>{
for(let [id,q] of Object.entries(z.need))item(id).qty=Math.max(0,g(item(id).qty-q))
db.log.unshift({kind:'work',date:today(),d,...z});db.draft={...d,name:'',lines:[blank()]};page=2;scrollTo(0,0)})
}
function stock(){
return hero('線材種類',db.items.length+' 款','剩餘總重',g(db.items.reduce((s,x)=>s+x.qty,0))+' g')+'<section><h3>我的毛線</h3>'+btn('＋ 新增線材與進貨','buy()','main')+'<p><small>依剩餘庫存金額與新進貨重量更新均價。不同色號可分開記錄。</small></p><div id=form></div>'+db.items.map((x,i)=>'<div class=line><div class=row><b>'+esc(x.name)+'</b>'+btn('補貨','buy('+i+')')+'</div>'+pair('剩餘 '+g(x.qty)+' g',money(x.qty*x.avg))+'<small>平均每克 '+x.avg.toFixed(4)+' 元</small><details><summary>進貨明細</summary>'+db.log.filter(l=>l.kind==='buy'&&l.id===x.id).map(l=>'<p>'+esc(l.date)+'　'+Number(l.n)+' 卷 × '+Number(l.w)+'g<br>每卷 '+money(l.price)+'　合計 '+money(l.sum)+'</p>').join('')+'</details></div>').join('')+'</section>'
}
function buy(i){let x=db.items[i],l=x&&db.log.find(l=>l.id===x.id)
purchase={id:x?.id||'',name:x?.name||'',date:today(),price:l?.price??'',w:l?.w??'',n:1,extra:0}
$('#form').innerHTML='<div class=line>'+field('name','品牌與色號',purchase,'','text')+field('date','進貨日期',purchase,'','date')+'<div class=grid>'+[['price','每卷實付（元）'],['w','每卷重量（g）'],['n','卷數'],['extra','整批運費分攤']].map(([k,t])=>field(k,t,purchase)).join('')+'</div><div class=row>'+btn('取消','show()','')+btn('儲存進貨','receive()','main')+'</div></div>'
if(x)$('#fname').disabled=true;$('#form').scrollIntoView({block:'center'})}
function receive(){
let {id,name,date,price,w,n,extra}=purchase;name=name.trim()
if(!name||!date||price===''||+price<0||!(+w>0&&+n>0&&Number.isInteger(+n)&&+extra>=0))return alert('請填妥線材名稱、日期、單價、重量與卷數')
let qty=+w*n,sum=+price*n+(+extra)
if(!Number.isFinite(sum+qty))return alert('請檢查進貨數值')
let x=item(id)||db.items.find(a=>a.name===name)
if(!id&&x&&!confirm('已有同名線材，併入該款庫存？'))return
change(()=>{
if(!x){x={id:crypto.randomUUID(),name,avg:0,qty:0};db.items.unshift(x)}
let before={...x}
x.avg=(x.avg*x.qty+sum)/(x.qty+qty);x.qty=g(x.qty+qty)
db.log.unshift({kind:'buy',date,id:x.id,name,price:+price,n:+n,w:+w,sum,before})
});toast('進貨已存，每克 '+x.avg.toFixed(4)+' 元')}
function undo(){let l=db.log[0];if(confirm('撤銷最近一筆並回復庫存？'))change(()=>{
if(l.kind==='buy'){Object.assign(item(l.id),l.before);if(!l.before.qty&&!l.before.avg&&!db.log.slice(1).some(a=>a.id===l.id)&&!db.draft.lines.some(a=>a.id===l.id))db.items=db.items.filter(a=>a.id!==l.id)}
else for(let [id,q] of Object.entries(l.need))item(id).qty=g(item(id).qty+q)
db.log.shift()})}
function reuse(i){if(confirm('以這份紀錄取代草稿？庫存線材會套用最新均價。'))change(()=>{db.draft=structuredClone(db.log[i].d);page=0;scrollTo(0,0)})}
function historyView(){return '<section><div class=row><h3>製作與進貨紀錄</h3>'+(db.log.length?btn('撤銷最近一筆','undo()'):'')+'</div>'+(!db.log.length?'還沒有紀錄。完成作品或登記進貨後會出現在這裡。':'')+db.log.map((l,i)=>'<div class=line><small>'+esc(l.date)+' · '+(l.kind==='buy'?'進貨':'作品')+'</small>'+(l.kind==='buy'?pair(esc(l.name)+' ＋'+g(l.n*l.w)+' g',money(l.sum)):pair(esc(l.d.name),money(l.total))+'<details><summary>成本明細與再次製作</summary>'+l.lines.map(a=>pair(esc(a.name)+' '+g(a.u)+'g',money(a.u*a.a))).join('')+pair('含雜支、不含人工',money(l.base))+pair('製作時間',+l.d.min+' 分')+pair('試賣價',money(+l.d.sale))+pair('預估利潤',money(l.profit))+btn('套用至試算','reuse('+i+')')+'</details>')+'</div>').join('')+'</section>'}
function settings(){return '<section><h3>本機資料</h3>草稿、庫存與紀錄只存於這台裝置的瀏覽器。請固定從主畫面使用，清除網站資料、換機或變更網址前請先備份。<p>'+btn('匯出備份','backup()','main')+'</p><label>從備份還原<input type=file accept=".json" onchange="restore(this.files[0])"></label></section><section><h3>使用小抄</h3>先在庫存輸入毛線品牌與色號。補貨請點同一款旁邊的「補貨」，均價依登記順序計算。<p>平均每克成本＝（剩餘成本＋這批實付總額）÷ 合計重量。</p>手動輸入只供試算，不會自動建立庫存。完成時只扣已選取的庫存線材。<p>建議售價＝［完整成本 ×（1＋成本加成率）＋固定費］÷（1－通路抽成率）。</p>金額以新台幣計算，顯示到小數第二位。預設的配件、工時及費率均可調整。</section>'}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='毛線小鎮-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function restore(f){if(!f)return;try{let x=JSON.parse(await f.text())
if(!Array.isArray(x.log)||!x.draft.lines.length||!x.items.every(a=>/^[a-f0-9-]+$/.test(a.id)&&Number.isFinite(a.avg)&&a.avg>=0&&Number.isFinite(a.qty)&&a.qty>=0)||!x.draft.lines.every(l=>!l.id||x.items.some(a=>a.id===l.id))||!x.log.every(l=>l.kind==='buy'?Number.isFinite(l.sum)&&Number.isFinite(l.price):l.kind==='work'&&[l.total,l.profit,l.base,...l.lines.map(a=>a.u)].every(Number.isFinite)))throw Error()
if(confirm('以備份覆蓋本機資料？共 '+x.items.length+' 款毛線、'+x.log.length+' 筆紀錄。'))change(()=>{db=x;page=0})
}catch{alert('無法讀取，請選擇毛線小鎮匯出的備份')}}
show()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('離線功能未啟用'))
