let editing=null
paint(document.querySelector('canvas'))
const $=s=>document.querySelector(s),key='yarn-town.v1',money=x=>'$'+x.toFixed(2),g=x=>+x.toFixed(5),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),blank=()=>({id:'',name:'',price:'',weight:'',use:''}),fresh=()=>({name:'',lines:[blank()],loss:0,zip:7,thread:1,parts:0,pack:2,misc:5,min:60,wage:200,markup:20,rate:0,fixed:0,sale:299})
let db={draft:fresh(),items:[],log:[]},page=0,timer,raw
function toast(s){$('#notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',3000)}
try{raw=localStorage.getItem(key);if(raw)db=JSON.parse(raw)}catch{$('#status').textContent='無法讀取本機資料'}
function save(){if(editing)return;try{if(localStorage.getItem(key)!==raw){alert('其他頁面已更新，請重新整理');location.reload();return}let s=JSON.stringify(db);localStorage.setItem(key,s);raw=s}catch{$('#status').textContent='未儲存，請匯出備份';toast('儲存失敗，請先匯出備份')}}
const item=id=>db.items.find(x=>x.id===id),today=()=>new Date().toLocaleDateString('sv-SE'),btn=(t,fn,c='mini')=>'<button class="'+c+'" onclick="'+fn+'">'+t+'</button>',pair=(t,v)=>'<p class=row><span>'+t+'</span><b>'+v+'</b></p>',hero=(a,b,c,d)=>'<div class="hero row"><div><small>'+a+'</small><b>'+b+'</b></div><div><small>'+c+'</small><b>'+d+'</b></div></div>'
function field(k,t,obj=db.draft,i='',type='number'){return '<label>'+t+'<input type="'+type+'" '+(type==='number'?'min="0" step="any" inputmode="decimal"':'')+' id="f'+i+k+'" value="'+esc(obj[k])+'" '+(obj===purchase?'oninput="purchase[this.dataset.k]=this.value" data-k="'+k+'"':'oninput="edit(this,\''+k+'\',\''+i+'\')"')+'></label>'}
function edit(el,k,i){(i===''?db.draft:db.draft.lines[i])[k]=el.value;save();calc()}
function fields(list){return '<div class=grid>'+list.map(([k,t])=>field(k,t)).join('')+'</div>'}
let purchase
function options(id){return db.items.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===id?'selected':'')+'>'+esc(x.name)+' · '+g(x.qty)+'g</option>').join('')}
function show(p=page){
if(busy)return;if(editing&&p!==0){if(!confirm('放棄尚未儲存的修改？'))return;endEdit()}

if(page!==p){sorting=false;scrollTo(0,0)};page=p
$('nav').innerHTML=['作品試算','毛線庫存','製作成品','進貨紀錄','我的小鎮'].map((t,i)=>btn('<svg viewBox="0 0 24 24"><path d="'+['M5 2H19V22H5Z M8 6H16V9H8Z M8 13H10M14 13H16M8 17H10M14 17H16','M3 8L12 3L21 8V18L12 22L3 18Z M3 8L12 13L21 8M12 13V22','M3 9H21V21H3Z M2 6H22V9H2Z M12 6V21 M12 6Q2 5 8 2Q11 1 12 6Q13 1 16 2Q22 5 12 6','M5 3H20V21H5ZM3 8H7M3 16H7M10 8H17M10 12H17M10 16H15','M2 11L12 2L22 11M5 9V21H19V9M10 21V14H14V21'][i]+'"/></svg>'+t,'show('+i+')',i===p?'active':'')).join('')
$('main').innerHTML=[draftView,stock,historyView,inventoryHistory,settings][p]();if(!p)calc();refreshPhotos()
}
function change(fn){fn();save();show()}
function quick(i){
return '<div class=quick>'+db.items.slice(0,3).map((x,j)=>btn(esc(x.name),'selectLine('+i+',db.items['+j+'].id)')).join('')+'</div>'
}
function selectLine(i,id){change(()=>db.draft.lines[i].id=id)}
function hookInfo(d){
 const no=String(d.hookNo??'').trim(), mm=String(d.hookMm??'').trim()
 const size=[no,mm&&!/mm|毫米/i.test(mm)?mm+' mm':mm].filter(Boolean).join(' · ')
 return size?'<small style="overflow-wrap:anywhere">鉤針 '+esc(size)+'</small>':''
}
function draftView(){let d=db.draft
return '<div id=summary></div><section><div class=row><h3>'+(editing?'修改成品':'作品試算')+'</h3>'+(editing?btn('取消修改','endEdit()'):btn('＋ 新作品','resetDraft()'))+'</div>'+(editing?field('made','製作日期',d,'','date')+'<small>原線材沿用製作時單價，新增線材採目前均價。日期僅供記錄，扣庫存依原登記順序。</small>':'')+field('name','作品名稱',d,'','text')+
'<div class=grid>'+field('hookNo','鉤針號數（選填）',d,'','text').replace('<input','<input placeholder="例如 5/0"')+field('hookMm','針徑 mm（選填）',d,'','text').replace('<input','<input inputmode="decimal" placeholder="例如 3.0"')+'</div>'+
d.lines.map((l,i)=>'<div class=line><div class=row><b><i class=dot style="background:'+['#eb9582','#81b8c8','#d6ae60'][i%3]+'"></i>線材 '+(i+1)+'</b>'+(d.lines.length>1?btn('移除','change(()=>db.draft.lines.splice('+i+',1))'):'')+'</div><select aria-label="選擇線材" onchange="selectLine('+i+',this.value)"><option value="">手動輸入價格</option>'+options(l.id)+'</select>'+quick(i)+(l.id?'<small>庫存均價 '+(editing?.prices.get(l.id)??item(l.id).avg).toFixed(4)+' 元／g</small>':field('name','線材名稱或色號',l,i,'text')+'<div class=grid>'+field('price','每卷價格（元）',l,i)+field('weight','每卷重量（g）',l,i)+'</div>')+'<div class=row>'+field('use','實際用量（g）',l,i)+'<b id=l'+i+'></b></div></div>').join('')+btn('＋ 新增一款毛線','change(()=>db.draft.lines.push(blank()))','add')+'<p><small>常用線材可先到「毛線庫存」記進貨，再從上方選用。</small></p></section>'+
'<section><details><summary>配件、耗損與雜支</summary>'+fields([['loss','額外耗損 %'],['zip','拉鍊'],['thread','縫線'],['parts','五金與裝飾'],['pack','包裝'],['misc','其他雜支']])+'<small>耗損只加計成本。庫存依實際用量扣重，若已含線頭請填 0%。</small></details></section>'+
'<section><h3>工時與售價</h3>'+fields([['sale','試賣價（元）'],['min','製作時間（分）'],['wage','時薪（元）'],['markup','成本加成 %'],['rate','通路抽成 %'],['fixed','固定手續費']])+'<div class=row>'+['現金','LINE Pay','蝦皮'].map((t,i)=>btn(t,'change(()=>db.draft.rate='+[0,2.31,7][i]+')')).join('')+'</div><small>費率為試算值，可自行修改。</small></section><section id=result></section>'+btn(editing?'儲存成品修改':'完成作品並記錄用量','finish()','main')}
function resetDraft(){if(confirm('清除目前草稿？庫存和製作紀錄會保留。'))change(()=>db.draft=fresh())}
function calc(){
let d=db.draft,Y=0,G=0,need={},error='',v={}
for(let k in fresh())if(!['name','lines'].includes(k)){v[k]=+d[k];if(!(v[k]>=0&&Number.isFinite(v[k])))error='請填寫有效的非負數'}
let lines=d.lines.map((l,i)=>{
let x=item(l.id),u=+l.use,a=x?(editing?.prices.get(l.id)??x.avg):+l.price/+l.weight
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
if(editing)return revise(editing.i,z)
let msg=''
for(let [id,q] of Object.entries(z.need)){let x=item(id);if(q>x.qty+1e-8)return alert(x.name+' 庫存不足，請先補貨');msg+='\n'+x.name+' −'+g(q)+'g'}
if(confirm('儲存「'+d.name+'」？只扣庫存選取的線材。'+msg))change(()=>{
for(let [id,q] of Object.entries(z.need))item(id).qty=Math.max(0,g(item(id).qty-q))
db.log.unshift({kind:'work',workId:uid(),date:today(),d,...z});db.draft={...d,name:'',hookNo:'',hookMm:'',lines:[blank()]};page=2;scrollTo(0,0)})
}
let sorting=false
const group=x=>x.series||'未分類', groups=()=>[...new Set([...(db.order||[]),...db.items.map(group)])], members=s=>db.items.filter(x=>group(x)===s)
const buys=x=>db.log.filter(l=>l.kind==='buy'&&l.id===x.id)
const sumBy=(xs,f)=>xs.reduce((s,x)=>s+f(x),0)
function totals(xs){
 let logs=xs.flatMap(buys),paid=sumBy(logs,l=>l.sum),qty=sumBy(xs,x=>x.qty),worth=sumBy(xs,x=>x.qty*x.avg)
 return '<div class=totals><span>累計進貨結算<b>'+money(paid)+'</b></span><span>剩餘庫存成本<b>'+money(worth)+'</b></span><span>剩餘重量<b>'+g(qty)+' g</b></span></div><small>庫存平均成本　'+(qty?(worth/qty).toFixed(4)+' 元／g':'—')+'</small>'
}
function stock(){
 return hero('毛線小鎮 · v12',groups().length+' 類 / '+db.items.length+' 色','剩餘總重',g(sumBy(db.items,x=>x.qty))+' g')+
 '<section><div class=row>'+btn('＋ 新增類別','openCategory()','main')+btn(sorting?'完成排序':'調整排序','sorting=!sorting;show()')+'</div><div id=form></div>'+
 (sorting?'<p>按住左側把手再上下拖曳，也可點箭頭。先排系列，再跨系列排常用色。調整系列時會將同系列色號排在一起，試算選單會跟著更新。</p>'+orderList(true)+orderList(false):
 '<p>'+btn('＋ 批次進貨','buy()','add')+(db.items.length?btn('庫存校正','correctStock()','fixStock'):'')+'</p><small>長按左側 ⠿ 上下拖曳類別，試算選單會同步排序。點選類別查看或修改進貨明細。相同系列可一次登記多色，補貨時會帶入上次的價格和重量。</small></p>'+totals(db.items))+'</section>'+
 (sorting?'':cards())
}
function detail(x){let ls=buys(x);return '<details><summary>進貨明細 · '+ls.length+' 筆</summary>'+totals([x])+ls.map((l,k)=>'<div class=lot><b>'+(k===ls.length-1?'首次進貨':'補貨 '+(ls.length-1-k))+'</b>　'+stamp(l)+'<br>'+money(l.price)+'／卷 × '+Number(l.n)+' 卷 · 每卷 '+Number(l.w)+' g<br>運費 '+money(l.sum-l.n*l.price)+'　結算 '+money(l.sum)+'<br>本批每克 '+(l.sum/(l.n*l.w)).toFixed(4)+' 元<div class="row lotOps">'+btn('修改','editLot('+db.log.indexOf(l)+')')+btn('刪除','applyLot('+db.log.indexOf(l)+',null)','mini danger')+'</div></div>').join('')+btn('移動分類','goBuy('+db.items.indexOf(x)+',true)')+'</details>'}
let selected,model,openMode
const meta=s=>(db.categories||[]).find(c=>c.title===s)||{}
function cards(){
return '<div class=cardlist>'+groups().map((s,j)=>{
let a=members(s),low=a.filter(x=>x.limit>0&&x.qty<=x.limit).length
return '<div class="row tile"><button class=grip aria-label="長按拖曳類別" oncontextmenu="return false" onpointerdown="drag(event,true,'+j+')">⠿</button><button class="row openCard" onclick="openCategory('+j+')"><img src="orange-180.png" width="52" alt=""><span>'+esc(s)+'<small>'+a.length+' 色 · '+g(sumBy(a,x=>x.qty))+' g'+(low?' · '+low+' 色低量':'')+'</small></span>›</button></div>'
}).join('')+'</div>'+(!groups().length?'<section>先建立毛線類別，例如帕司達 S802，再加入不同色號。</section>':'')
}
function panel(title,html,foot){
 let el=$('#sheet')
 el.innerHTML='<div class=cap></div><div class="row head">'+btn(openMode==='view'?'關閉':'取消','closeSheet()')+'<b>'+title+'</b>'+ (openMode==='view'?'<span></span>':btn('儲存','commitSheet()','mini main'))+'</div><div class=inside>'+html+'</div><div class=foot>'+foot+'</div>'
 if(!el.open)el.showModal()
 $('.inside').scrollTop=0
}
function closeSheet(){if(openMode==='correct')return leaveCorrection();if(openMode==='lot')return backToLot(item(db.log[lotIndex].id));$('#sheet').close()}
function openCategory(j=-1){
 selected=groups()[j]
 let a=members(selected),sample=a.flatMap(buys)[0],m=meta(selected)
 model={title:selected||'',price:m.price??sample?.price??'',w:m.w??sample?.w??'',note:m.note||'',rows:a.map(x=>({...x,color:x.color||x.name,limit:x.limit||0}))}
 if(j<0)return editSheet()
 openMode='view'
 panel('毛線入庫紀錄','<h3>'+esc(selected)+'</h3>'+totals(a)+a.map(lotCard).join('')+
 btn('＋ 新增毛線','addSpec()','add'),btn('編輯類別詳情　›','editSheet()','main'))
}
function clock(){return new Date().toTimeString().slice(0,5)}
function stamp(l){return esc(l.date)+(l.time?' '+esc(l.time):'')}
function lotCard(x){
 const l=buys(x).slice().sort((a,b)=>stamp(b).localeCompare(stamp(a)))[0]
 return '<div class=spec><div class=row><b>'+esc(x.color||x.name)+'</b>'+btn('補貨','goBuy('+db.items.indexOf(x)+')')+'</div>'+
 (l?'<div class=latest>最近入庫　'+stamp(l)+'<br><b>'+money(l.price)+'／卷</b> × '+Number(l.n)+' 卷<br>本批結算　'+money(l.sum)+'</div>':'<p>尚無入庫紀錄</p>')+
 '<small>剩餘 '+g(x.qty)+' g　平均 '+x.avg.toFixed(4)+' 元／g</small>'+btn('庫存校正','correctStock('+db.items.indexOf(x)+')','fixStock')+detail(x)+'</div>'
}
function goBuy(i,m=false){if(model.rows.some(r=>r.id&&+r.qty!==item(r.id).qty)&&!confirm('放棄未儲存的庫存調整？'))return;closeSheet();m?classify(i):buy(i)}
function inputFor(obj,k,t,i,txt=false,ph=''){
 let path=i==null?'model':'model.rows['+i+']'
 return '<label>'+t+'<input '+(txt?'type=text':'type=number min=0 step=any inputmode=decimal')+' placeholder="'+esc(ph)+'" value="'+esc(obj[k])+'" oninput="'+path+'.'+k+'=this.value"></label>'
}
function editSheet(){
 openMode='edit'
 panel(selected?'編輯類別詳情':'新增類別','<h3>基本資訊</h3>'+inputFor(model,'title','類別名稱／品牌系列（必填）',null,true,'例如 帕司達 S802')+
 '<div class=grid>'+inputFor(model,'price','預設每卷進價（元）')+inputFor(model,'w','預設每卷重量（g）')+'</div>'+inputFor(model,'note','備註',null,true)+
 '<h3>毛線規格 · '+model.rows.length+' 色</h3><small>新色可沿用預設值。既有色的進貨價格保留在明細，調整庫存不改均價。低量提醒填 0 即關閉。</small>'+
 model.rows.map((r,i)=>'<div class=spec><div class=row><b>規格 '+(i+1)+'</b>'+btn('− 刪除','dropSpec('+i+')','mini danger')+'</div>'+inputFor(r,'color','色號／顏色',i,true,'例如 01 乳白')+'<div class=grid>'+
 (r.id?inputFor(r,'qty','剩餘庫存（g）',i):inputFor(r,'price','每卷進價',i,false,'沿用預設')+inputFor(r,'w','每卷克重',i,false,'沿用預設')+inputFor(r,'n','進貨卷數',i))+
 inputFor(r,'limit','低量提醒（g）',i)+'</div>'+(r.id?'<small>每克 '+r.avg.toFixed(4)+' 元</small>':'')+'</div>').join('')+
 btn('＋ 新增毛線規格','addSpec()','add')+(selected?'<p>'+btn('刪除整個類別','commitSheet(true)','danger')+'</p>':''),btn(selected?'儲存變更':'建立類別','commitSheet()','main'))
}
function addSpec(){model.rows.push({color:'',price:'',w:'',n:1,limit:0});editSheet();$('.inside').scrollTop=$('.inside').scrollHeight}
function dropSpec(i){if(model.rows[i].id&&!confirm('確定要從庫存移除此色號？儲存後生效。'))return
let y=$('.inside').scrollTop;model.rows.splice(i,1);editSheet();$('.inside').scrollTop=y}
function commitSheet(del=false){
 if(openMode==='correct')return commitCorrection()
 if(openMode==='lot')return saveLot()
 let s=model.title.trim(),all=groups(),rows=del?[]:model.rows
 if(del){if(!confirm('刪除「'+selected+'」和底下所有顏色？'))return}
 else if(!s||s!==selected&&all.includes(s))return alert('請輸入不同的類別名稱')
 let names=new Set(),valid=v=>v!==''&&Number.isFinite(+v)&&+v>=0
 if(!del&&((model.price!==''&&!valid(model.price))||(model.w!==''&&!(+model.w>0))))return alert('請檢查預設進價與重量')
 for(let r of rows){
 let c=r.color.trim()
 if(!c||names.has(c)||!valid(r.limit))return alert('請填寫不重複的色號及低量提醒')
 names.add(c)
 if(r.id){if(!valid(r.qty))return alert('請輸入有效庫存')}else{
 let p=r.price===''?model.price:r.price,w=r.w===''?model.w:r.w
 if(!valid(p)||!(+w>0&&Number.isInteger(+r.n)&&+r.n>0&&Number.isFinite(p*r.n+w*r.n)))return alert('請填入進價、每卷重量與正整數卷數，可沿用類別預設')
 }}
 let gone=members(selected).filter(x=>!rows.some(r=>r.id===x.id))
 if(db.draft.lines.some(l=>gone.some(x=>x.id===l.id)))return alert('請先將要刪除的毛線從作品試算移除')
 if(!del&&selected&&s!==selected)for(let x of [...(db.bin||[]),...gone])if(group(x)===selected){x.color=x.color||x.name;x.series=s;x.name=s+" · "+x.color}
 db.bin=[...(db.bin||[]),...gone];db.items=db.items.filter(x=>!gone.includes(x))
 db.categories=(db.categories||[]).filter(m=>m.title!==selected)
 db.order=all.filter(t=>!del||t!==selected).map(t=>t===selected?s:t)
 if(!del){
 if(!selected)db.order.push(s)
 db.categories.push({title:s,price:model.price,w:model.w,note:model.note})
 for(let r of rows){
 let color=r.color.trim(),name=s==='未分類'?color:s+' · '+color
 let x=item(r.id)
 if(!x){
 let price=+(r.price===''?model.price:r.price),w=+(r.w===''?model.w:r.w),n=+r.n
 x={id:crypto.randomUUID(),avg:price/w,qty:g(n*w)}
 db.items.push(x);db.log.unshift({kind:'buy',date:today(),time:clock(),name,id:x.id,w,n,price,sum:price*n,before:{qty:0,avg:0}})
 }else if(x.qty!==+r.qty){
 db.log.unshift({kind:'adjust',date:today(),name,id:x.id,old:x.qty,qty:+r.qty});x.qty=+r.qty
 }
 Object.assign(x,{series:s,color,name,limit:+r.limit})
 }}
 closeSheet();save();show();toast(del?'已刪除類別':'已儲存')
}
function recoverNeeded(ids){
 const i=(db.bin||[]).findIndex(x=>ids.includes(x.id))
 if(i<0||editing)return alert('找不到原線材，無法調整庫存。')
 if(confirm('這筆紀錄需要「'+db.bin[i].name+'」。要將它放回庫存嗎？完成後請再操作一次。'))revive(i)
}
function revive(i){
 let a=db.bin[i]
 if(members(group(a)).some(x=>(x.color||x.name)===(a.color||a.name)))return alert('目前已有相同色號，請先更名')
 change(()=>{db.items.push(a);db.bin.splice(i,1)})
}
function form(content){
 $('#form').innerHTML='<div class=line>'+content+'<div class=row>'+btn('取消','show()','')+btn('儲存','receive()','main')+'</div></div>'
 $('#form').scrollIntoView({block:'start'})
}
function seriesInput(s){
 return '<label>品牌／系列<select id=series onchange="toggleSeries()"><option value="">＋ 建立新系列</option>'+groups().map((t,i)=>'<option value="'+(i+1)+'" '+(t===s?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label><label id=newSeries '+(s?'hidden':'')+'>新系列名稱<input id=brand placeholder="例如 帕司達 S802"></label>'
}
function toggleSeries(){
 $('#newSeries').hidden=!!$('#series').value
 let x=members(groups()[+$('#series').value-1])[0],l=x&&buys(x)[0]
 if(!purchase.move)for(let k of ['price','w'])$('#f'+k).value=purchase[k]=l?.[k]??meta(groups()[+$('#series').value-1])[k]??''
}
function classify(i){
 let x=db.items[i];purchase={id:x.id,move:true,color:x.color||x.name}
 form(seriesInput(group(x))+field('color','顏色／色號',purchase,'','text')+'<small>只改分類與顯示名稱，保留原有的庫存和進貨紀錄。</small>')
}
function buy(i,j){
 let x=db.items[i],s=x?group(x):groups()[j],sample=x||members(s)[0],l=sample&&buys(sample)[0]
 purchase={id:x?.id||'',color:x?.color||x?.name||'',date:today(),time:clock(),price:l?.price??meta(s).price??'',w:l?.w??meta(s).w??'',n:1,extra:0}
 form((x?'<h3>補貨 · '+esc(x.name)+'</h3>':seriesInput(s)+field('color','顏色／色號（多色用逗號分隔）',purchase,'','text')+'<small>例如 01 乳白、14 淺藍。每色同價同卷數，運費平均分攤。不同價格請分次登記。</small>')+field('date','入庫日期',purchase,'','date')+field('time','入庫時間',purchase,'','time')+'<div class=grid>'+[['price','每卷實付（元）'],['w','每卷重量（g）'],['n','每色卷數'],['extra','整批運費分攤']].map(([k,t])=>field(k,t,purchase)).join('')+'</div>')
}
function receive(){
 let {id,color,date,price,w,n,extra,move}=purchase,x=item(id)
 let s=x&&!move?group(x):groups()[+$('#series').value-1]||$('#brand').value.trim()
 let colors=id?[color.trim()]:color.split(/[,，、]/).map(v=>v.trim()).filter(Boolean)
 if(!s||!colors[0]||new Set(colors).size!==colors.length)return alert('請填系列與不重複的色號')
 let find=c=>members(s).find(a=>(a.color||a.name)===c)
 let title=c=>s==='未分類'?c:s+' · '+c
 if(move){
 if(find(colors[0])&&find(colors[0])!==x)return alert('這個色號已存在')
 return change(()=>Object.assign(x,{series:s,color:colors[0],name:title(colors[0])}))
 }
 let qty=+w*n,sum=+price*n+(+extra)/colors.length
 if(!date||price===''||+price<0||!(+w>0&&+n>0&&Number.isInteger(+n)&&+extra>=0&&Number.isFinite(sum+qty)))return alert('請確認日期、單價、重量與卷數')
 let existing=colors.filter(find)
 if(!id&&existing.length&&!confirm(existing.join('、')+' 已存在，登記為補貨？'))return
 change(()=>{
 for(let c of colors){
 let a=x||find(c)
 if(!a){a={id:crypto.randomUUID(),series:s,color:c,name:title(c),avg:0,qty:0};db.items.push(a)}
 let before={...a}
 a.avg=(a.avg*a.qty+sum)/(a.qty+qty);a.qty=g(a.qty+qty)
 db.log.unshift({kind:'buy',date,time:purchase.time,id:a.id,name:a.name,price:+price,n:+n,w:+w,sum,before})
 }
 db.order=[...new Set([...(db.order||[]),...groups()])]
 sorting=false
 });toast('已記錄 '+colors.length+' 色，共 '+money(sum*colors.length))
}
function orderList(series){
 let arr=series?groups():db.items.map(x=>x.name)
 return '<h3>'+(series?'庫存系列順序':'試算選單順序')+'</h3><div>'+arr.map((name,i)=>'<div class="row sortrow"><button class=grip aria-label="按住拖曳" onpointerdown="drag(event,'+series+','+i+')" oncontextmenu="return false">⠿</button><span>'+esc(name)+'</span>'+btn('↑','reorder('+series+','+i+','+(i-1)+')')+btn('↓','reorder('+series+','+i+','+(i+1)+')')+'</div>').join('')+'</div>'
}
function reorder(series,i,j){
 let arr=series?groups():db.items
 if(j<0||j>=arr.length||i===j)return
 arr.splice(j,0,arr.splice(i,1)[0])
 if(series){db.order=arr;db.items=arr.flatMap(members)}
 save();show()
}
function drag(e,series,i){
 if(!e.isPrimary||e.button!==0)return
 let h=e.currentTarget,row=h.parentNode,rows=[...row.parentNode.children],j=i,y=e.clientY,active=false,frame
 h.setPointerCapture(e.pointerId)
 let timer=setTimeout(()=>{active=true;row.classList.add('moving');tick()},300)
 function tick(){
 if(y<70||y>innerHeight-120)scrollBy(0,y<70?-7:7)
 locate();frame=requestAnimationFrame(tick)
 }
 function locate(){
 let d=Infinity
 rows.forEach((r,k)=>{let b=r.getBoundingClientRect(),dist=Math.abs(b.top+b.height/2-y);if(dist<d){d=dist;j=k}})
 rows.forEach((r,k)=>r.classList.toggle('target',k===j))
 }
 h.onpointermove=a=>{y=a.clientY}
 h.onpointerup=h.onpointercancel=h.onlostpointercapture=a=>{
 if(active&&a.type==="pointerup"){y=a.clientY;locate()}
 clearTimeout(timer);cancelAnimationFrame(frame)
 h.onpointermove=h.onpointerup=h.onpointercancel=h.onlostpointercapture=null
 rows.forEach(r=>r.classList.remove('moving','target'))
 if(active&&a.type==='pointerup')reorder(series,i,j)
 }
}
function undo(){let l=db.log[0];if((l.kind==='work'?Object.keys(l.need):[l.id]).some(id=>!item(id)))return recoverNeeded(l.kind==='work'?Object.keys(l.need):[l.id]);if(confirm('撤銷最近一筆並回復庫存？'))change(()=>{
if(l.kind==='buy'){Object.assign(item(l.id),{avg:l.before.avg,qty:l.before.qty});if(!l.before.qty&&!l.before.avg&&!db.log.slice(1).some(a=>a.id===l.id)&&!db.draft.lines.some(a=>a.id===l.id))db.items=db.items.filter(a=>a.id!==l.id)}
else if(l.kind==='adjust')item(l.id).qty=l.old;else for(let [id,q] of Object.entries(l.need))item(id).qty=g(item(id).qty+q)
db.log.shift()})}
function reuse(i){if(db.log[i].d.lines.some(l=>l.id&&!item(l.id)))return recoverNeeded(db.log[i].d.lines.map(a=>a.id));if(confirm('以這份紀錄取代草稿？庫存線材會套用最新均價。'))change(()=>{db.draft=structuredClone(db.log[i].d);page=0;scrollTo(0,0)})}
function historyView(){
 const works=db.log.filter(l=>l.kind==='work')
 return hero('製作成品',works.length+' 件','含人工總成本',money(sumBy(works,l=>l.total)))+(works.length?'<small class=hint>點照片可放大或更換，點作品名稱看明細。</small>':'')+
 (works.length?db.log.map((l,i)=>{
 if(l.kind!=='work')return ''
 const d=l.d
 return '<section class=product>'+photoHead(l,i)+'<details><summary>'+esc(d.name)+'<small>'+esc(l.date)+'　·　'+g(l.G)+' g</small>'+hookInfo(d)+'<span class="row cash">材料＋雜支<strong>'+money(l.base)+'</strong></span><small class=row>含人工總成本<b>'+money(l.total)+'</b></small></summary>'+
 '<h3>材料與雜支明細</h3>'+l.lines.map(a=>pair(esc(a.name)+' · '+g(a.u)+' g',money(a.u*a.a))).join('')+
 pair('額外耗損',+d.loss+'%')+[['拉鍊','zip'],['縫線','thread'],['五金與裝飾','parts'],['包裝','pack'],['其他雜支','misc']].map(([t,k])=>pair(t,money(+d[k]))).join('')+
 '<div class="costBand supplies">'+pair('材料＋雜支小計',money(l.base))+'</div>'+
 '<div class="costBand hours">'+pair('人工費用',money(l.total-l.base))+'<small>製作 '+Number(d.min)+' 分鐘 · 時薪 '+money(+d.wage)+'</small>'+pair('含人工總成本',money(l.total))+'</div>'+
 '<div class=sales>'+pair('試賣價',money(+d.sale))+pair('通路費用',money(d.sale*d.rate/100+Number(d.fixed)))+'</div>'+
 '<div class="costBand earnings'+(l.profit<0?' deficit':'')+'">'+pair(l.profit<0?'預估虧損':'預估利潤',money(Math.abs(l.profit)))+'<small>已扣除材料、雜支、人工與通路費用</small></div>'+
 '<div class=row>'+btn('修改','editWork('+i+')','main')+btn('刪除','revise('+i+')','remove')+'</div><p>'+btn('套用至試算','reuse('+i+')','add')+'</p></details></section>'
 }).join(''):'<section>還沒有成品。到作品試算完成第一件作品，就會出現在這裡。<p>'+btn('前往作品試算','show(0)','main')+'</p></section>')
}
function inventoryHistory(){
 const rows=db.log.map(l=>l.kind==='work'?'':'<div class=line><small>'+stamp(l)+' · '+(l.kind==='buy'?'進貨':l.correction?'庫存校正':'盤點')+'</small>'+(l.kind==='adjust'?pair(esc(l.name),Number(l.old)+' → '+Number(l.qty)+' g'):pair(esc(l.name)+' ＋'+g(l.n*l.w)+' g',money(l.sum)))+'</div>').join('')
 return '<section><div class=row><h3>進貨紀錄</h3>'+(db.log.length&&db.log[0].kind!=='work'?btn('撤銷最近一筆','undo()'):'')+'</div>'+(rows||'目前尚無進貨紀錄。')+'</section>'
}
function editWork(i){
 const l=db.log[i]
 if(l.d.lines.some(a=>a.id&&!item(a.id)))return recoverNeeded(l.d.lines.map(a=>a.id))
 editing={i,original:db.draft,prices:new Map(l.d.lines.map((a,j)=>[a.id,l.lines[j].a]))}
 db.draft={...structuredClone(l.d),made:l.date}
 page=0;show();scrollTo(0,0)
}
function endEdit(){
 db.draft=editing.original;editing=null;page=2;show();scrollTo(0,0)
}
function revise(i,z){
 const log=structuredClone(db.log),old=log[i],pending=[]
 if(z&&!db.draft.made)return alert('請填寫製作日期')
 if(!z&&!confirm('刪除「'+old.d.name+'」及其照片並回補用線？後續若有盤點，以盤點重量為準。此操作無法復原。'))return
 for(const id of new Set([...Object.keys(old.need),...Object.keys(z?.need||{})])){
  const diff=(old.need[id]||0)-(z?.need[id]||0)
  if(!diff)continue
  const x=item(id)
  if(!x)return recoverNeeded([id])
  let {qty,avg}=x
  // Undo later events on a copy to recover stock immediately after this work.
  for(let j=0;j<i;j++){
   const a=log[j]
   if(a.kind==='buy'&&a.id===id){qty=a.before.qty;avg=a.before.avg}
   else if(a.kind==='adjust'&&a.id===id)qty=a.old
   else if(a.kind==='work')qty=g(qty+(a.need[id]||0))
  }
  qty=g(qty+diff)
  if(qty<0)return alert(x.name+' 在製作當時庫存不足，請確認用量。')
  const state=replay(log,x,i-1,qty,avg)
  if(!state)return
  pending.push([x,state])
 }
 if(z){
  const {made,...d}=db.draft
  log[i]={...old,...z,date:made,d}
 }else log.splice(i,1)
 for(const [x,state] of pending)Object.assign(x,state)
 db.log=log
 if(z)endEdit()
 save();if(!z&&raw===JSON.stringify(db))cleanPhoto(old.photo);show();toast(z?'成品已更新':'已刪除成品並重算庫存')
}
function settings(){return '<section><h3>本機資料統計</h3><div id=sizes></div>草稿、庫存與紀錄只存於這台裝置的瀏覽器。請固定從主畫面使用，清除網站資料、換機或變更網址前請先備份。<p>'+btn('一般備份 · 不含照片','backup()')+'</p><p>'+btn('完整備份 · 含照片','backup(true)','main')+'</p><label><small>換手機請選完整備份。一般備份只能沿用本機仍有的對應照片。</small>從備份還原（JSON 或 ytown）<input type=file onchange="restore(this.files[0])"></label></section><section><h3>使用小抄</h3>先在庫存輸入毛線品牌與色號。調整排序後，前三個顏色會出現在試算快捷鍵。每色獨立計價，系列均價僅供參考。補貨請點同一款旁邊的「補貨」，均價依登記順序計算。<p>平均每克成本＝（剩餘成本＋這批實付總額）÷ 合計重量。</p>手動輸入只供試算，不會自動建立庫存。完成時只扣已選取的庫存線材。<p>建議售價＝［完整成本 ×（1＋成本加成率）＋固定費］÷（1－通路抽成率）。</p>金額以新台幣計算，顯示到小數第二位。預設的配件、工時及費率均可調整。</section>'}
const worksOf=data=>data.log.filter(l=>l.kind==='work')
const uid=()=>crypto.randomUUID()
let photoDB,urls=[],viewToken=0,busy=false
function photos(){
 if(!photoDB)photoDB=new Promise((resolve,reject)=>{
  const r=indexedDB.open('yarn-town.images.'+location.pathname.replace(/index\.html$/,''),1)
  r.onupgradeneeded=()=>r.result.createObjectStore('photos')
  r.onerror=()=>reject(r.error)
  r.onsuccess=()=>resolve(r.result)
 })
 return photoDB
}
async function storePhoto(id,blob){
 const base=await photos()
 return new Promise((resolve,reject)=>{
  const tx=base.transaction('photos',blob===undefined?'readonly':'readwrite'),s=tx.objectStore('photos')
  const r=blob===undefined?s.get(id):blob===null?s.delete(id):s.put(blob,id)
  tx.oncomplete=()=>resolve(r.result)
  tx.onabort=()=>reject(tx.error)
 })
}
function cleanPhoto(id){
 if(id&&!worksOf(db).some(l=>l.photo===id))storePhoto(id,null).catch(()=>toast('照片清理失敗'))
}
function photoHead(l,i){
 return '<button class="pic" aria-label="查看或新增成品照片" onclick="picture('+i+')"><img alt="" id="thumb'+i+'" src="orange-180.png"><span>'+(l.photo?'放大':'＋ 照片')+'</span></button>'
}
function refreshPhotos(){
 const token=++viewToken
 urls.forEach(u=>URL.revokeObjectURL(u));urls=[]
 if(page===4)stats(token)
 if(page!==2)return
 db.log.forEach(async(l,i)=>{
  if(l.kind!=='work'||!l.photo)return
  try{
   const b=await storePhoto(l.photo)
   if(token!==viewToken)return
   if(!b)throw Error()
   const u=URL.createObjectURL(b);urls.push(u);$('#thumb'+i).src=u
  }catch{if(token===viewToken)$('#thumb'+i).nextElementSibling.textContent='補照片'}
 })
}
function picture(i){
 const l=db.log[i],img=$('#thumb'+i),has=img.src.startsWith('blob:')
 $('#viewer').innerHTML='<div class=row><b>'+esc(l.d.name)+'</b>'+btn('關閉',"if(!busy)document.getElementById('viewer').close()".replaceAll("'",'&quot;'))+'</div>'+
 '<img class=preview alt="成品照片" src="'+esc(img.src)+'"><small>'+(has?'每件成品一張，原始照片留在手機相簿。':'選擇照片後會自動壓縮，只儲存在這台裝置。')+'</small>'+
 '<div class=row>'+['相簿','拍照'].map((a,j)=>'<label class=pick>'+(j?'拍照':has?'更換照片':'選擇照片')+'<input type=file accept="image/*" '+(j?'capture="environment"':'')+' onchange="setPicture('+i+',this.files[0]);this.value=&quot;&quot;"></label>').join('')+'</div>'+
 (l.photo?btn('移除照片','setPicture('+i+',null)','danger'):'')+'<small id=progress role=status></small>'
 $('#viewer').showModal()
}
async function compress(file){
 const img=new Image(),url=URL.createObjectURL(file)
 try{
  img.src=url;await img.decode()
  const c=document.createElement('canvas')
  let scale=Math.min(1,800/Math.max(img.naturalWidth,img.naturalHeight))
  for(let n=0;n<12;n++){
   c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale))
   const ctx=c.getContext('2d')
   ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
   const encode=t=>new Promise(resolve=>c.toBlob(resolve,t,n ? .75 : .8))
   let b=await encode('image/webp')
   if(b?.type!=='image/webp')b=await encode('image/jpeg')
   if(!b)throw Error()
   if(b.size<=100000)return b
   scale*=.84
  }
  throw Error()
 }finally{URL.revokeObjectURL(url)}
}
async function setPicture(i,file){
 if(busy||file===undefined||(!file&&!confirm('移除這張成品照片？手機相簿的原圖會保留。')))return
 const l=db.log[i],prev=l.photo,id=file?uid():null
 busy=true;$('#progress').textContent='處理中…'
 try{
  if(file)await storePhoto(id,await compress(file))
  if(db.log[i]!==l||localStorage.getItem(key)!==raw)throw Error()
  const next=structuredClone(db);next.log[i].photo=id
  const s=JSON.stringify(next);localStorage.setItem(key,s);raw=s;db=next
  $('#viewer').close();cleanPhoto(prev)
  const el=$('#thumb'+i);el.src='orange-180.png';el.nextElementSibling.textContent=id?'放大':'＋ 照片'
  refreshPhotos();toast(id?'已儲存照片':'已移除照片')
 }catch{cleanPhoto(id);$('#progress').textContent='未儲存，請確認手機空間或改用 JPG 照片。'}
 finally{busy=false}
}
function sizeText(n){return n>=1e6?(n/1e6).toFixed(2)+' MB':(n/1000).toFixed(1)+' KB'}
async function bundle(data){
 const files=[],index=[]
 for(const w of worksOf(data)){
  if(!w.photo)continue
  const b=await storePhoto(w.photo)
  if(!b)throw Error('missing')
  files.push(b);index.push([w.photo,b.type,b.size])
 }
 const header=new Blob([JSON.stringify({format:'yarn9',data,index})])
 return {count:files.length,bytes:sumBy(files,b=>b.size),full:new Blob(['YT09'+String(header.size).padStart(8,'0'),header,...files],{type:'application/octet-stream'})}
}
function plain(data){return new Blob([JSON.stringify(data)],{type:'application/json'})}
async function stats(token){
 const s=$('#sizes')
 s.innerHTML=pair('成品數量',worksOf(db).length+' 件')+pair('一般備份',sizeText(plain(db).size))
 try{
  const b=await bundle(db)
  if(token===viewToken)s.innerHTML+=pair('成品照片',b.count+' 張 · '+sizeText(b.bytes))+pair('完整備份',sizeText(b.full.size))
 }catch{s.innerHTML+='<small>有照片無法讀取，請重新選取後再完整備份。</small>'}
}
async function backup(full=false){
 try{
  const data=structuredClone(db),blob=full?(await bundle(data)).full:plain(data)
  const a=document.createElement('a');a.href=URL.createObjectURL(blob)
  a.download='毛線小鎮-v12-'+(full?'完整':'一般')+'-'+today()+(full?'.ytown':'.json')
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }catch{alert('備份未完成，請確認照片能正常讀取。')}
}
async function unpack(f){
 const start=await f.slice(0,12).text()
 if(!start.startsWith('YT09'))return {data:JSON.parse(await f.text())}
 let p=12+Number(start.slice(4))
 const {format,data,index}=JSON.parse(await f.slice(12,p).text())
 if(format!=='yarn9')throw Error()
 const files=new Map()
 for(const [id,type,n] of index){
  if(!['image/webp','image/jpeg'].includes(type)||!Number.isSafeInteger(n)||n<1||n>100000)throw Error()
  files.set(id,f.slice(p,p+n,type));p+=n
 }
 if(p!==f.size)throw Error()
 return {data,files}
}
async function restore(f){if(!f)return;try{const {data:x,files}=await unpack(f)
if(!Array.isArray(x.categories||[])||!Array.isArray(x.order||[])||!(x.bin||[]).every(a=>/^[a-f0-9-]+$/.test(a.id)&&Number.isFinite(a.qty)&&Number.isFinite(a.avg))||!Array.isArray(x.log)||!x.draft.lines.length||!x.items.every(a=>/^[a-f0-9-]+$/.test(a.id)&&Number.isFinite(a.avg)&&a.avg>=0&&Number.isFinite(a.qty)&&a.qty>=0)||!x.draft.lines.every(l=>!l.id||x.items.some(a=>a.id===l.id))||!x.log.every(l=>l.kind==='buy'?Number.isFinite(l.sum)&&Number.isFinite(l.price):l.kind==='adjust'?Number.isFinite(l.old)&&Number.isFinite(l.qty):l.kind==='work'&&[l.total,l.profit,l.base,...l.lines.map(a=>a.u)].every(Number.isFinite)))throw Error()
const old=worksOf(db),rows=worksOf(x),staged=[];if(rows.some(w=>!w.d||!Array.isArray(w.d.lines)||!w.need))throw Error()
if(!confirm((files?'完整備份含 '+files.size+' 張照片。':'一般備份不含照片，只會沿用相同成品的本機照片。')+'將覆蓋目前資料，未列入備份的作品及照片會移除。確定還原 '+rows.length+' 件成品及 '+x.items.length+' 款毛線？'))return
try{
 for(const w of rows){
  w.workId ||= uid()
  if(files&&w.photo){
   const b=files.get(w.photo)
   if(!b)throw Error()
   const id=uid();await storePhoto(id,b);staged.push(id);w.photo=id
  }else if(!files){
   const prev=old.find(l=>l.workId===w.workId)
   w.photo=prev?.photo||null
  }
 }
 const s=JSON.stringify(x)
 if(localStorage.getItem(key)!==raw)throw Error()
 localStorage.setItem(key,s);raw=s;db=x
}catch(e){staged.forEach(cleanPhoto);throw e}
old.forEach(l=>cleanPhoto(l.photo))
sorting=false;show(4);toast('已還原備份')
}catch{alert('還原失敗，請確認備份檔及手機剩餘空間。')}}
if(worksOf(db).some(l=>!l.workId)){
 worksOf(db).forEach(l=>l.workId ||= uid())
 save()
}
show()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('離線功能未啟用'))

let lotIndex
function backToLot(x){
 openCategory(groups().indexOf(group(x)))
 const d=document.querySelectorAll('#sheet .spec details')[members(selected).indexOf(x)]
 if(d){d.open=true;d.scrollIntoView({block:'start'})}
}
function editLot(i){
 const l=db.log[i]
 lotIndex=i
 openMode='lot'
 purchase={...l,time:l.time||'',extra:Math.max(0,l.sum-l.n*l.price)}
 panel('修改進貨明細','<h3>'+esc(item(l.id).name)+'</h3>'+
 field('date','入庫日期',purchase,'','date')+field('time','入庫時間',purchase,'','time')+
 '<div class=grid>'+[['price','每卷單價（元）'],['n','卷數'],['w','每卷重量（g）'],['extra','此色運費（元）']].map(([k,t])=>field(k,t,purchase)).join('')+
 '</div><p>只修改這一筆。均價依原登記順序重算，已完成作品的成本維持原紀錄。</p>','')
}
function saveLot(){
 const {date,time,price,n,w,extra}=purchase
 const sum=price*n + Number(extra)
 if(!date||[price,n,w,extra].some(v=>v===''||+v<0)||!(Number.isSafeInteger(+n)&&n>0&&w>0&&Number.isFinite(sum+n*w)))return alert('請確認日期、價格、卷數、重量及運費')
 applyLot(lotIndex,{date,time,price:+price,n:+n,w:+w,sum})
}
function applyLot(i,patch){
 const log=structuredClone(db.log),l=log[i],x=item(l.id)
 if(!patch&&!confirm('確定刪除「'+x.name+'」'+stamp(l)+' 的進貨紀錄（'+money(l.sum)+'）？將重算庫存，無法直接復原。'))return
 let {qty,avg}=l.before
 if(patch)Object.assign(l,patch)
 else log.splice(i,1)
 const state=replay(log,x,patch?i:i-1,qty,avg)
 if(!state)return
 db.log=log
 Object.assign(x,state)
 save();show();backToLot(x)
}
function replay(log,x,start,qty,avg){
 for(let j=start;j>=0;j--){
  const a=log[j]
  if(a.kind==='buy'&&a.id===x.id){
   Object.assign(a.before,{qty,avg})
   avg=(qty*avg+a.sum)/(qty+a.n*a.w)
   qty=g(qty+a.n*a.w)
  }else if(a.kind==='adjust'&&a.id===x.id){
   if(!qty&&!avg&&a.qty>0&&!log.slice(j+1).some(z=>z.kind==='buy'&&z.id===x.id))return alert('後續有盤點庫存，請保留進貨成本資料。')
   a.old=qty
   if(a.correction==='deduct')a.qty=g(qty-a.amount)
   qty=a.qty
  }else if(a.kind==='work')qty=g(qty-(a.need[x.id]||0))
  if(qty<0||!Number.isFinite(qty+avg))return alert('這項變更會讓庫存不足或成本異常，已保留原紀錄。')
 }
 return {qty,avg}
}

let correctionOrigin
function correctStock(i=-1){
 correctionOrigin=i<0?null:db.items[i]
 openMode='correct'
 const picker=i<0?'<label>毛線與色號<select id="checkYarn" onchange="resetCheck()"><option value="">請選擇毛線</option>'+options('')+'</select></label>':'<h3>'+esc(correctionOrigin.name)+'</h3>'
 panel('庫存校正',picker+
 '<label>校正方式<select id="checkMode" onchange="resetCheck()"><option value="remain">填入實際剩餘重量</option><option value="deduct">扣除已用重量</option></select></label>'+
 '<label><span id="checkLabel"></span><input type="number" inputmode="decimal" min="0" step="any" id="checkAmount" placeholder="請輸入克數" oninput="previewCheck()"></label>'+
 '<div id="checkResult" aria-live="polite"></div><small>只扣庫存，不建立成品、不列支出。原進價和每克均價不變。需要增加重量請用補貨或編輯類別詳情。</small>',
 btn('確認校正','commitCorrection()','main'))
 resetCheck()
}
function resetCheck(){
 $('#checkAmount').value=''
 $('#checkLabel').textContent=$('#checkMode').value==='remain'?'秤重後剩下多少（g）':'要扣掉多少（g）'
 previewCheck()
}
function previewCheck(){
 const x=correctionOrigin||item($('#checkYarn').value),out=$('#checkResult')
 if(!x){out.textContent='請先選擇要校正的毛線';return}
 const mode=$('#checkMode').value,v=$('#checkAmount').value,n=Number(v)
 const qty=g(mode==='remain'?n:x.qty-n),amount=g(x.qty-qty)
 let error=x.qty===0?'目前已無庫存':v===''?'請輸入重量':!Number.isFinite(n)||n<0||n>x.qty?'請輸入 0 到 '+g(x.qty)+' g 之間的重量':amount<=0?'沒有要扣除的重量':''
 out.innerHTML=pair('目前庫存',g(x.qty)+' g')+(error?'<p class=warn>'+error+'</p>':pair('本次扣除','−'+amount+' g')+pair('校正後剩餘',qty+' g'))
 if(!error)return {x,qty,amount,mode}
}
function leaveCorrection(){
 const x=correctionOrigin
 openMode='view'
 if(!x)return $('#sheet').close()
 openCategory(groups().indexOf(group(x)))
 document.querySelectorAll('#sheet .spec')[members(selected).indexOf(x)]?.scrollIntoView({block:'nearest'})
}
function commitCorrection(){
 const check=previewCheck()
 if(!check)return
 const {x,qty,amount,mode}=check
 if(!confirm('「'+x.name+'」扣除 '+amount+' g，剩餘 '+qty+' g。確定校正？'))return
 const entry={kind:'adjust',correction:mode,date:today(),time:clock(),id:x.id,name:x.name,old:x.qty,qty,amount}
 try{
  if(localStorage.getItem(key)!==raw)return alert('其他頁面已更新，請先重新整理。')
  const s=JSON.stringify({...db,items:db.items.map(y=>y===x?{...y,qty}:y),log:[entry,...db.log]})
  localStorage.setItem(key,s);raw=s
 }catch{return alert('未儲存，請確認手機剩餘空間。')}
 x.qty=qty;db.log.unshift(entry)
 show();leaveCorrection();toast('已扣除 '+amount+' g，剩下 '+qty+' g')
}
