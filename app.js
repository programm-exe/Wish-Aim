(function(){
'use strict';
var KEY='wishaim.data.v1';
var VERSION='v13';
var LINK_API='https://wish-aim-kaspi.kissingbog.workers.dev/'; /* адрес помощника для ссылок Kaspi (Cloudflare Worker); пока пусто, кнопка скрыта */ /* показывается в Профиле: менять вместе с номером в sw.js */
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var uid=function(){return Math.random().toString(36).slice(2,9)};

/* icons */
var IC={
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 next:'<path d="M9 5l7 7-7 7"/>',
 edit:'<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13 7l4 4"/>',
 trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 link:'<path d="M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1"/><path d="M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1"/>',
 cal:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 archive:'<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/>',
 grid:'<rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>',
 export:'<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>',
 image:'<rect x="4" y="5" width="16" height="14" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="M5 17l5-4 4 3 2-2 3 3"/>',
 list:'<path d="M5 7h14M5 12h14M5 17h9"/>',
 gift:'<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M12 9v11M4 13h16M12 9C10 9 7 8.5 7 6.8S10.5 5 12 9zm0 0c2 0 5-.5 5-2.2S13.5 5 12 9z"/>',
 cake:'<rect x="4" y="12" width="16" height="8" rx="2"/><path d="M4 16c2 1.5 4 1.5 8 0s6 1.5 8 0M12 12V8M12 5.5v.5"/>',
 tree:'<path d="M12 3l6 8h-3l4 6H5l4-6H6z"/><path d="M12 17v4"/>',
 heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
 star:'<path d="M12 4l2.4 5 5.4.7-4 3.8 1 5.4L12 16.3 7.2 18.9l1-5.4-4-3.8 5.4-.7z"/>',
 plane:'<path d="M3 12l18-8-6 16-3-7z"/><path d="M12 13l9-9"/>',
 laptop:'<rect x="5" y="5" width="14" height="10" rx="2"/><path d="M3 19h18"/>',
 shirt:'<path d="M8 4L3 7l2 4 3-1v10h8V10l3 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
 book:'<path d="M6 4h12v16H8a2 2 0 0 1-2-2z"/><path d="M6 18a2 2 0 0 1 2-2h10"/>',
 cup:'<path d="M5 8h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2"/>',
 tag:'<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="9" cy="9" r="1.3"/>',
 cloud:'<path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 8.5 4.8 4.8 0 0 1 17 18z"/>',
 moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
 pin:'<path d="M9 4h6l-1 5.5 3 3H7l3-3z"/><path d="M12 12.5V20"/>',
 grip:'<circle cx="9" cy="6" r="1.3"/><circle cx="15" cy="6" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="18" r="1.3"/><circle cx="15" cy="18" r="1.3"/>',
 share:'<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.9l7.6-3.8M8.2 13.1l7.6 3.8"/>'
};
var PICK_ICONS=['list','gift','cake','tree','heart','star','plane','laptop','shirt','book','cup','tag'];
var COLORS=['pink','peach','butter','mint','sky','lilac'];
var svg=function(n,c){return '<svg class="ic '+(c||'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(IC[n]||IC.tag)+'</svg>'};

/* dates */
var MON=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
var MONG=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
var pad=function(n){return n<10?'0'+n:''+n};
var iso=function(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
var parse=function(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2])};
var TODAY=(function(){var d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())})();
var fmtDate=function(s){if(!s)return '';var d=parse(s);return d.getDate()+' '+MONG[d.getMonth()]+(d.getFullYear()!==TODAY.getFullYear()?' '+d.getFullYear():'')};
var daysLeft=function(s){return Math.round((parse(s)-TODAY)/864e5)};
var leftText=function(n){if(n===0)return 'сегодня';if(n===1)return 'завтра';if(n<0)return Math.abs(n)+' дн. назад';return 'через '+n+' дн.'};
var fmtPrice=function(n){return n?Number(n).toLocaleString('ru-RU')+' ₸':'без цены'};
var addDays=function(n){var d=new Date(TODAY);d.setDate(d.getDate()+n);return iso(d)};
var nextAnnual=function(m,day){var y=TODAY.getFullYear();var d=new Date(y,m,day);if(d<TODAY)d=new Date(y+1,m,day);return iso(d)};

var PRIO={low:['Низкий',1],mid:['Средний',2],high:['Высокий',3]};
var STAT={want:'Хочу',reserved:'Зарезервировано',bought:'Исполнено',gifted:'Подарили'};
var REM={none:'Без напоминания',day:'За день',week:'За неделю'};

/* data */
function seed(){
  var cats=[
    {id:'plain',name:'Обычный список',color:'lilac',icon:'list'},
    {id:'hol',name:'Праздники',color:'pink',icon:'gift'},
    {id:'bd',name:'Дни рождения',color:'peach',icon:'cake'},
    {id:'ny',name:'Новый год',color:'mint',icon:'tree'},
    {id:'me',name:'Подарки себе',color:'butter',icon:'heart'},
    {id:'trip',name:'Путешествия',color:'sky',icon:'plane'},
    {id:'tech',name:'Техника',color:'sky',icon:'laptop'},
    {id:'wear',name:'Одежда',color:'pink',icon:'shirt'},
    {id:'book',name:'Книги',color:'butter',icon:'book'},
    {id:'kit',name:'Кухня',color:'mint',icon:'cup'}
  ];
  var events=[
    {id:'e2',title:'Новый год',date:nextAnnual(0,1),type:'holiday',remind:'week',yearly:true},
    {id:'e3',title:'8 марта',date:nextAnnual(2,8),type:'holiday',remind:'day',yearly:true},
    {id:'e4',title:'Наурыз',date:nextAnnual(2,21),type:'holiday',remind:'none',yearly:true}
  ];
  return {cats:cats,wishes:[],events:events,settings:{theme:'auto'}};
}
function rollEvents(){
  S.events.forEach(function(e){
    if(!e.yearly)return;
    var d=parse(e.date),old=e.date;
    while(d<TODAY){d.setFullYear(d.getFullYear()+1)}
    e.date=iso(d);
    if(e.date!==old){S.wishes.forEach(function(w){if(w.eventId===e.id&&w.date===old)w.date=e.date})}
  });
}
var S=load();
if(!S.settings.theme)S.settings.theme='auto';
rollEvents();
if(window.WishSync)WishSync.init(S);
function load(){try{var r=localStorage.getItem(KEY);if(r){var o=JSON.parse(r);if(o&&o.cats&&o.wishes&&o.events&&o.settings)return o}}catch(e){}return seed()}
function save(){if(window.WishSync)WishSync.stamp(S);try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){toast('Не удалось сохранить: в браузере не хватает места. Уберите фото или сохраните копию данных.');return false}}
function touch(){save();applyTheme()}
function applyTheme(){var t=S.settings.theme,r=document.documentElement;if(t==='light'||t==='dark')r.setAttribute('data-theme',t);else r.removeAttribute('data-theme')}

var ui={view:S.settings.view==='target'?'target':'list',tgtSel:null,screen:'home',cat:null,q:'',sort:'manual',searchOpen:false,detail:null,calY:TODAY.getFullYear(),calM:TODAY.getMonth(),calSel:null,confirmDel:false,confirmReset:false,delLeft:0};
var catOf=function(id){return S.cats.filter(function(c){return c.id===id})[0]};
var evOf=function(id){return S.events.filter(function(e){return e.id===id})[0]};
var wishOf=function(id){return S.wishes.filter(function(w){return w.id===id})[0]};
var isArch=function(w){return w.status==='bought'||w.status==='gifted'};

/* toast */
var toastT;
function toast(msg){var t=$('#toast');t.innerHTML='<div class="toast" role="status">'+esc(msg)+'</div>';clearTimeout(toastT);toastT=setTimeout(function(){t.innerHTML=''},2200)}

/* list helpers */
function visible(arch){
  var l=S.wishes.filter(function(w){return arch?isArch(w):!isArch(w)});
  if(ui.cat)l=l.filter(function(w){return w.cats.indexOf(ui.cat)>-1});
  if(ui.q){var q=ui.q.toLowerCase();l=l.filter(function(w){return (w.name+' '+w.notes).toLowerCase().indexOf(q)>-1})}
  var pr={high:3,mid:2,low:1};
  var s=ui.sort;
  l=l.slice().sort(function(a,b){
    if(arch){var da=a.doneDate||'',db=b.doneDate||'';if(da!==db)return da<db?1:-1;return b.t-a.t}
    var pa=a.pinned?1:0,pb=b.pinned?1:0;
    if(pa!==pb)return pb-pa;
    if(s==='manual')return (a.ord!=null?a.ord:-1)-(b.ord!=null?b.ord:-1)||b.t-a.t;
    if(s==='prio')return pr[b.prio]-pr[a.prio]||b.t-a.t;
    if(s==='priceAsc')return a.price-b.price;
    if(s==='priceDesc')return b.price-a.price;
    if(s==='name')return a.name.localeCompare(b.name,'ru');
    return b.t-a.t;
  });
  return l;
}
function wishCard(w){
  var cats=w.cats.map(catOf).filter(Boolean).map(function(c){return '<i class="k-'+c.color+'">'+esc(c.name)+'</i>'}).join('');
  var n=PRIO[w.prio][1];
  var ev=w.eventId&&evOf(w.eventId);
  var man=ui.sort==='manual';
  return '<div class="swipe'+(man?' m':'')+'">'+(man?'<span class="drag-h" role="button" aria-label="Перетащить, чтобы изменить порядок" title="Перетащить">'+svg('grip')+'</span>':'')+'<button class="sw-del" data-a="swipe-del" data-id="'+w.id+'" tabindex="-1" aria-label="Удалить желание">'+svg('trash')+'<span>Удалить</span></button><button class="wish" data-a="open" data-id="'+w.id+'">'+
    '<span class="body"><span class="wcats">'+cats+'</span>'+
    '<span class="wname">'+(w.pinned?svg('pin','pinmark'):'')+esc(w.name)+'</span>'+
    '<span class="wmeta">'+(w.price?'<span>'+fmtPrice(w.price)+'</span>':'')+'<span class="prio" data-n="'+n+'" title="Приоритет: '+PRIO[w.prio][0]+'"><span></span><span></span><span></span></span>'+
    (w.status!=='want'?'<span class="pill '+w.status+'">'+STAT[w.status]+'</span>':'')+
    (ev?'<span>'+esc(ev.title)+'</span>':'')+
    '</span></span>'+
    (w.photo?'<img class="wthumb" alt="" src="'+w.photo+'">':'')+'</button></div>';
}
function doneCard(w){
  var c=catOf(w.cats[0])||S.cats[0];
  var pic=w.donePhoto||w.photo;
  return '<button class="polaroid k-'+c.color+'" data-a="open" data-id="'+w.id+'">'+
    '<span class="pic">'+(pic?'<img alt="" src="'+pic+'">':svg(c.icon))+'</span>'+
    '<span class="pname">'+esc(w.name)+'</span>'+
    '<span class="pdate">'+(w.doneDate?fmtDate(w.doneDate):(w.status==='gifted'?'Подарили':'Исполнено'))+'</span></button>';
}
function listHtml(arch){
  var l=visible(arch);
  if(!l.length){
    return '<div class="empty"><b>'+(ui.q?'Ничего не найдено':(arch?'Здесь будут исполненные желания':'Здесь пока пусто'))+'</b>'+
      (ui.q?'Попробуйте другое слово.':(arch?'Когда желание сбудется, нажмите в нём «Исполнилось».':'Нажмите плюс внизу и добавьте первое желание.'))+'</div>';
  }
  return arch?'<div class="done-grid">'+l.map(doneCard).join('')+'</div>':l.map(wishCard).join('');
}
function sumHtml(arch){
  var l=visible(arch);
  if(arch){
    var y=String(TODAY.getFullYear()),n=S.wishes.filter(function(w){return isArch(w)&&(w.doneDate||'').slice(0,4)===y}).length;
    return '<span>Исполнено: '+l.length+'</span>'+(n?'<span>В этом году сбылось: '+n+'</span>':'');
  }
  return '<span>'+l.length+' '+plural(l.length,['желание','желания','желаний'])+'</span>';
}
function plural(n,f){var a=Math.abs(n)%100,b=a%10;if(a>10&&a<20)return f[2];if(b>1&&b<5)return f[1];if(b===1)return f[0];return f[2]}

/* views */
function homeView(){
  var arch=ui.screen==='archive';
  var tags='<button class="chip all '+(ui.cat?'':'on')+'" data-a="cat" data-id="">Все</button>'+
    S.cats.map(function(c){return '<button class="chip k-'+c.color+' '+(ui.cat===c.id?'on':'')+'" data-a="cat" data-id="'+c.id+'">'+esc(c.name)+'</button>'}).join('');
  var ups=S.events.filter(function(e){var d=daysLeft(e.date);return e.remind!=='none'&&d>=0&&d<=(e.remind==='day'?1:7)}).sort(function(a,b){return a.date<b.date?-1:1});
  var banner=(!arch&&!ui.q)?ups.map(function(u){return '<button class="upnext" data-a="goto" data-id="calendar">'+svg('cal')+'<span>'+esc(u.title)+'</span><small>'+leftText(daysLeft(u.date))+'</small></button>'}).join(''):'';
  var tgt=!arch&&ui.view==='target';
  var search=(ui.searchOpen&&!tgt)?'<div class="searchrow"><input id="q" type="search" placeholder="Поиск по желаниям" value="'+esc(ui.q)+'" aria-label="Поиск">'+
    '<select id="sort" aria-label="Сортировка"><option value="manual">Мой порядок</option><option value="new">Сначала новые</option><option value="prio">По приоритету</option><option value="priceAsc">Дешевле</option><option value="priceDesc">Дороже</option><option value="name">По алфавиту</option></select></div>':'';
  return '<header class="top"><button class="ib" data-a="drawer" aria-label="Меню">'+svg('menu')+'</button>'+
    '<h1>'+(arch?'Исполнено':'Wish<span>&amp;</span>Aim')+'</h1>'+
    (tgt?'<span class="ib"></span>':'<button class="ib'+(ui.q?' dot':'')+'" data-a="search" aria-label="Поиск и фильтры">'+svg(ui.searchOpen?'close':'search')+'</button>')+'</header>'+(arch?'':viewRow())+
    search+'<div class="tags" role="group" aria-label="Категории">'+tags+'</div>'+
    '<div class="scroll">'+(tgt?targetView():banner+'<div class="sum" id="sum">'+sumHtml(arch)+'</div><div id="list">'+listHtml(arch)+'</div>')+'</div>';
}
/* мишень: взгляд на список, чем сильнее хочется, тем ближе к центру */
var RINGS=[{k:'high',name:'Высокий',a:0,b:22},{k:'mid',name:'Средний',a:22,b:37},{k:'low',name:'Низкий',a:37,b:50}];
function viewRow(){
  return '<div class="viewrow"><div class="seg" role="group" aria-label="Вид главного экрана">'+
    ['list','target'].map(function(k){return '<button type="button" class="'+(ui.view===k?'on':'')+'" data-a="view" data-v="'+k+'" aria-pressed="'+(ui.view===k)+'">'+(k==='list'?'Список':'Мишень')+'</button>'}).join('')+'</div></div>';
}
function ringTracks(a,b,d){
  var pad=.7,step=d*1.12,tr=[],r=b-d/2-pad;
  while(r>=(a>0?a+d/2:d*.55)-1e-9){tr.push({r:r,cap:Math.max(1,Math.floor(2*Math.PI*r/step))});r-=step}
  if(!tr.length){var m=(a+b)/2;tr.push({r:m,cap:Math.max(1,Math.floor(2*Math.PI*m/step))})}
  if(a===0&&tr[tr.length-1].r>=step-1e-9)tr.push({r:0,cap:1,center:true});
  return tr;
}
/* размеры и координаты в процентах от стороны мишени; центр (50,50) */
function placeRing(n,a,b){
  if(!n)return {d:0,pts:[]};
  var d=11,tr;
  for(;;){
    tr=ringTracks(a,b,d);
    var cap=tr.reduce(function(s,t){return s+t.cap},0);
    if(cap>=n||d-.2<3.4)break;
    d-=.2;
  }
  var normal=tr.filter(function(t){return !t.center}),cn=tr.filter(function(t){return t.center})[0];
  var capN=normal.reduce(function(s,t){return s+t.cap},0),use=normal;
  if(cn&&n===1)use=[cn];else if(cn&&n>capN)use=normal.concat([cn]);
  var C=use.reduce(function(s,t){return s+t.cap},0);
  var cnt=use.map(function(t){return Math.min(t.cap,Math.floor(n*t.cap/C))});
  var left=n-cnt.reduce(function(s,x){return s+x},0);
  while(left>0){
    var bi=-1,bf=-1;
    use.forEach(function(t,i){var fr=n*t.cap/C-cnt[i];if(cnt[i]<t.cap&&fr>bf){bf=fr;bi=i}});
    if(bi<0){bi=0}
    cnt[bi]++;left--;
  }
  var pts=[];
  use.forEach(function(t,i){
    var c=cnt[i];
    for(var k=0;k<c;k++){
      if(t.center){pts.push({x:50,y:50});continue}
      var ang=(-90+(i%2)*(90/c)+(k+.5)*360/c)*Math.PI/180;
      pts.push({x:50+t.r*Math.cos(ang),y:50+t.r*Math.sin(ang)});
    }
  });
  return {d:d,pts:pts};
}
function targetList(){
  var l=S.wishes.filter(function(w){return !isArch(w)});
  if(ui.cat)l=l.filter(function(w){return w.cats.indexOf(ui.cat)>-1});
  return l;
}
function dotHtml(w,p,d){
  var c=catOf(w.cats[0])||S.cats[0]||{color:'lilac',icon:'tag'},sel=ui.tgtSel===w.id;
  return '<button type="button" class="dot k-'+c.color+(sel?' sel':'')+(d<4.8?' tiny':'')+'" style="left:'+p.x.toFixed(2)+'%;top:'+p.y.toFixed(2)+'%;width:'+d.toFixed(2)+'%" data-a="tgt" data-id="'+w.id+'" aria-label="'+esc(w.name)+(w.pinned?', закреплено':'')+'" aria-pressed="'+sel+'">'+svg(c.icon)+(w.pinned?'<span class="pb">'+svg('pin')+'</span>':'')+'</button>';
}
function targetBody(){
  var l=targetList();
  if(ui.tgtSel&&!l.some(function(w){return w.id===ui.tgtSel}))ui.tgtSel=null;
  var out='<i class="ring r3"></i><i class="ring r2"></i><i class="ring r1"></i>',labels='',dots='';
  RINGS.forEach(function(R){
    var g=l.filter(function(w){return (PRIO[w.prio]?w.prio:'mid')===R.k}).sort(function(x,y){return (y.pinned?1:0)-(x.pinned?1:0)||y.t-x.t});
    var pl=placeRing(g.length,R.a,R.b);
    if(!g.length)labels+='<span class="rl empty" style="top:'+(R.a?50-(R.a+R.b)/2:50)+'%">'+R.name+(R.a?' · пока пусто':'<br>ждёт первое желание')+'</span>';
    g.forEach(function(w,i){dots+=dotHtml(w,pl.pts[i],pl.d)});
  });
  return out+labels+dots;
}
function targetCap(){
  var w=ui.tgtSel&&wishOf(ui.tgtSel);
  if(w){
    var c=catOf(w.cats[0]);
    return '<button type="button" class="capcard k-'+(c?c.color:'lilac')+'" data-a="open" data-id="'+w.id+'"><span class="wcats"><i>'+esc(c?c.name:'')+'</i></span><b>'+esc(w.name)+'</b><small>'+(PRIO[w.prio]||PRIO.mid)[0]+(w.pinned?' · закреплено':'')+' · нажмите ещё раз, чтобы открыть</small></button>';
  }
  if(!targetList().length)return '<span>Здесь пока пусто. Нажмите плюс внизу и добавьте желание.</span>';
  return '<span>Чем сильнее хочется, тем ближе к центру: в середине высокий приоритет, снаружи низкий. Нажмите на кружок, чтобы увидеть название.</span>';
}
function targetView(){
  var body=targetBody();
  return '<div class="tgt" id="tgt" data-a="tgt-clear" role="group" aria-label="Мишень желаний">'+body+'</div><div class="tgtcap" id="tgtcap" aria-live="polite">'+targetCap()+'</div>';
}
function refreshTarget(){
  var t=$('#tgt');if(!t)return;
  t.innerHTML=targetBody();$('#tgtcap').innerHTML=targetCap();
  var b=$('.dot.sel');if(b&&b.focus)b.focus();
}

function catsView(){
  var rows=S.cats.map(function(c){
    var n=S.wishes.filter(function(w){return w.cats.indexOf(c.id)>-1&&!isArch(w)}).length;
    return '<button class="row k-'+c.color+'" data-a="cat-edit" data-id="'+c.id+'"><span class="bub">'+svg(c.icon)+'</span><span class="grow"><b>'+esc(c.name)+'</b></span><span class="cnt">'+n+'</span>'+svg('next')+'</button>';
  }).join('');
  return '<header class="top"><button class="ib" data-a="drawer" aria-label="Меню">'+svg('menu')+'</button><h1>Категории</h1><span class="ib"></span></header>'+
    '<div class="scroll">'+rows+'<button class="btn block" data-a="cat-new" style="margin-top:6px">'+svg('plus')+' Новая категория</button></div>';
}
function calView(){
  var y=ui.calY,m=ui.calM,first=new Date(y,m,1),off=(first.getDay()+6)%7,dim=new Date(y,m+1,0).getDate();
  var marks={};
  S.events.forEach(function(e){marks[e.date]=1});
  S.wishes.forEach(function(w){if(w.date&&!isArch(w))marks[w.date]=1});
  var cells='';
  ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].forEach(function(d){cells+='<div class="wd">'+d+'</div>'});
  for(var i=0;i<off;i++)cells+='<div class="day out"></div>';
  for(var d=1;d<=dim;d++){
    var s=y+'-'+pad(m+1)+'-'+pad(d);
    cells+='<button class="day'+(s===iso(TODAY)?' today':'')+(ui.calSel===s?' sel':'')+'" data-a="day" data-id="'+s+'" aria-label="'+d+' '+MONG[m]+'">'+d+(marks[s]?'<i></i>':'')+'</button>';
  }
  var evs=S.events.filter(function(e){return ui.calSel?e.date===ui.calSel:(parse(e.date).getMonth()===m&&parse(e.date).getFullYear()===y)}).sort(function(a,b){return a.date<b.date?-1:1});
  var list=evs.length?evs.map(evCard).join(''):'<div class="empty"><b>'+(ui.calSel?'В этот день ничего нет':'В этом месяце событий нет')+'</b>Добавьте праздник или день рождения.</div>';
  return '<header class="top"><button class="ib" data-a="drawer" aria-label="Меню">'+svg('menu')+'</button><h1>Календарь</h1><button class="ib" data-a="ev-new" aria-label="Добавить событие">'+svg('plus')+'</button></header>'+
    '<div class="scroll"><div class="monthbar"><button class="ib" data-a="mon" data-id="-1" aria-label="Предыдущий месяц">'+svg('back')+'</button><b>'+MON[m]+' '+y+'</b><button class="ib" data-a="mon" data-id="1" aria-label="Следующий месяц">'+svg('next')+'</button></div>'+
    '<div class="grid7">'+cells+'</div>'+
    '<div class="sectitle">'+(ui.calSel?fmtDate(ui.calSel):'События месяца')+'</div>'+list+'</div>';
}
function evCard(e){
  var ws=S.wishes.filter(function(w){return w.eventId===e.id});
  var rem=['none','day','week'].map(function(r){return '<button class="'+(e.remind===r?'on':'')+'" data-a="remind" data-id="'+e.id+'" data-v="'+r+'">'+({none:'Нет',day:'За день',week:'За неделю'})[r]+'</button>'}).join('');
  return '<div class="evt"><header><div><h3>'+esc(e.title)+'</h3><div class="sub">'+fmtDate(e.date)+' · '+leftText(daysLeft(e.date))+'</div></div>'+
    '<span class="pill">'+(e.type==='birthday'?'День рождения':'Праздник')+'</span></header>'+
    '<div class="seg mini" role="group" aria-label="Напоминание">'+rem+'</div>'+
    (ws.length?'<ul>'+ws.map(function(w){return '<li><span>'+esc(w.name)+'</span></li>'}).join('')+'</ul>':'<div class="sub" style="margin-top:10px">К событию пока ничего не привязано.</div>')+
    '<div class="actions"><button class="btn" data-a="attach-open" data-id="'+e.id+'">'+svg('plus')+' Желание</button><button class="btn danger" data-a="ev-del" data-id="'+e.id+'">'+svg('trash')+' Удалить</button></div></div>';
}
function isStandalone(){return (window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||window.navigator.standalone===true}
function profileView(){
  var s=S.settings;
  var th=['auto','light','dark'].map(function(t){return '<button class="'+(s.theme===t?'on':'')+'" data-a="theme" data-v="'+t+'">'+({auto:'Авто',light:'Светлая',dark:'Тёмная'})[t]+'</button>'}).join('');
  var inst='';
  if(!isStandalone()){
    inst='<div class="sectitle">Установка</div>'+
      (deferredPrompt?'<button class="btn primary block" data-a="install">'+svg('plus')+' Установить приложение</button>':'')+
      '<div class="hint">На телефоне Android: меню браузера → «Установить приложение». На iPhone: «Поделиться» → «На экран Домой». На компьютере: значок установки в адресной строке Chrome.</div>';
  }
  return '<header class="top"><button class="ib" data-a="drawer" aria-label="Меню">'+svg('menu')+'</button><h1>Профиль</h1><span class="ib"></span></header>'+
    '<div class="scroll">'+
    '<div class="row"><span class="bub k-sky">'+svg('cloud')+'</span><span class="grow"><b>Данные хранятся на этом устройстве</b><small>В браузере. Чтобы перенести их на другое устройство, сохраните копию данных и загрузите её там.</small></span></div>'+
    '<div class="actions" style="margin:0 0 6px"><button class="btn" data-a="export-json">'+svg('export')+' Сохранить</button><button class="btn" data-a="import-json">'+svg('archive')+' Загрузить</button></div>'+
    '<input id="import-file" type="file" accept="application/json,.json" hidden>'+
    (window.WishSync?WishSync.html():'')+
    inst+
    '<div class="sectitle">Оформление</div><div class="seg" role="group" aria-label="Тема">'+th+'</div>'+
    '<div class="sectitle">Прочее</div>'+
    '<button class="row" data-a="export-open"><span class="bub k-lilac">'+svg('export')+'</span><span class="grow"><b>Экспорт списка</b><small>Скопировать список текстом</small></span>'+svg('next')+'</button>'+
    '<div class="row"><span class="bub k-peach">'+svg('cal')+'</span><span class="grow"><b>Напоминания</b><small>Показываются на главном экране за неделю или за день до события</small></span></div>'+
    '<div class="row"><span class="bub k-butter">'+svg('link')+'</span><span class="grow"><b>Поделиться списком</b><small>Появится позже</small></span></div>'+
    '<div class="row"><span class="bub k-mint">'+svg('tag')+'</span><span class="grow"><b>Язык</b><small>Русский · другие языки позже</small></span></div>'+
    (ui.confirmReset?(window.WishSync&&WishSync.on()?'<p class="hint">Вы вошли в аккаунт: данные удалятся и на других ваших устройствах.</p>':'')+'<div class="actions"><button class="btn danger" data-a="reset">Да, удалить всё</button><button class="btn" data-a="reset-no">Оставить</button></div>':'<button class="btn danger block" data-a="reset" style="margin-top:6px">Удалить все данные</button>')+
    '<p class="hint" style="text-align:center;margin-top:18px">Wish&amp;Aim · версия '+VERSION+'</p>'+
    '</div>';
}
function delBtns(w){
  if(!ui.confirmDel)return '<button class="btn danger wide" data-a="del">'+svg('trash')+' Удалить</button>';
  var wait=isArch(w)&&ui.delLeft>0;
  return '<button class="btn danger" data-a="del-yes"'+(wait?' disabled':'')+'>Удалить насовсем'+(wait?' · '+ui.delLeft:'')+'</button><button class="btn" data-a="del-no">Оставить</button>';
}
function detailView(w){
  var first=catOf(w.cats[0])||S.cats[0];
  var done=isArch(w);
  var cats=w.cats.map(catOf).filter(Boolean).map(function(c){return '<span class="chip on k-'+c.color+'" style="height:28px">'+svg(c.icon)+esc(c.name)+'</span>'}).join('');
  var ev=w.eventId&&evOf(w.eventId);
  var pic=done?(w.donePhoto||w.photo):w.photo;
  var pinBtn=done?'':'<button class="ib'+(w.pinned?' pinned':'')+'" data-a="pin" aria-pressed="'+(w.pinned?'true':'false')+'" aria-label="'+(w.pinned?'Открепить':'Закрепить')+'" title="'+(w.pinned?'Открепить':'Закрепить')+'">'+svg('pin')+'</button>';
  var body;
  if(done){
    body='<div class="done-stamp">'+svg('star')+'<span>'+(w.status==='gifted'?'Подарили':'Исполнилось')+(w.doneDate?' · '+fmtDate(w.doneDate):'')+'</span></div>'+
      (w.doneNote?'<div class="block"><small>Подпись</small><p>'+esc(w.doneNote)+'</p></div>':'')+
      (w.notes?'<div class="block"><small>Заметки</small><p>'+esc(w.notes)+'</p></div>':'')+
      '<div class="actions">'+
        '<button class="btn primary" data-a="share">'+svg('share')+' Поделиться</button>'+
        '<button class="btn" data-a="status" data-v="want">Вернуть в список</button>'+
        '<button class="btn wide" data-a="fulfill">'+svg('edit')+' Изменить подпись, дату и фото</button>'+
        delBtns(w)+
      '</div>';
  }else{
    var stat=['want','reserved'].map(function(k){return '<button class="'+(w.status===k?'on':'')+'" data-a="status" data-v="'+k+'">'+STAT[k]+'</button>'}).join('');
    body='<div class="facts"><div class="fact"><small>Цена</small><b>'+(w.price?fmtPrice(w.price):'не указана')+'</b></div><div class="fact"><small>Приоритет</small><b>'+PRIO[w.prio][0]+'</b></div><div class="fact"><small>К дате</small><b>'+(w.date?fmtDate(w.date):'не задано')+'</b></div></div>'+
      '<div class="seg" role="group" aria-label="Статус" style="margin-bottom:10px">'+stat+'</div>'+
      (w.notes?'<div class="block"><small>Заметки</small><p>'+esc(w.notes)+'</p></div>':'')+
      (ev?'<div class="block"><small>Событие</small><p>'+esc(ev.title)+' · '+fmtDate(ev.date)+'</p></div>':'')+
      '<div class="actions">'+
        '<button class="btn primary wide" data-a="fulfill">'+svg('star')+' Исполнилось</button>'+
        (w.link?'<a class="btn" href="'+esc(w.link)+'" target="_blank" rel="noopener">'+svg('link')+' Открыть ссылку</a>':'<span class="btn" style="opacity:.45">'+svg('link')+' Нет ссылки</span>')+
        '<button class="btn" data-a="pick-event">'+svg('cal')+' В событие</button>'+
        '<button class="btn wide" data-a="move">'+svg('grid')+' Переместить в категории</button>'+
        delBtns(w)+
      '</div>';
  }
  return '<header class="top"><button class="ib" data-a="close-detail" aria-label="Назад">'+svg('back')+'</button><h1 style="font-size:15px">Желание</h1><span class="hbtns">'+pinBtn+'<button class="ib" data-a="edit" aria-label="Редактировать">'+svg('edit')+'</button></span></header>'+
    '<div class="scroll k-'+first.color+'">'+
    '<div class="hero'+(pic?' sq':'')+'">'+(pic?'<img alt="" src="'+pic+'">':svg(first.icon))+'</div>'+
    '<h2 class="dname">'+esc(w.name)+'</h2><div class="chips">'+cats+'</div>'+
    body+'</div>';
}
function navHtml(){
  var it=function(id,ic,label){return '<button class="it'+(ui.screen===id?' on':'')+'" data-a="goto" data-id="'+id+'" '+(ui.screen===id?'aria-current="page"':'')+'>'+svg(ic)+'<span>'+label+'</span></button>'};
  return it('home','list','Список')+it('cats','grid','Категории')+'<button class="plus" data-a="add" aria-label="Добавить желание">'+svg('plus')+'</button>'+it('archive','star','Исполнено')+it('profile','user','Профиль');
}

/* render */
function render(){
  swipeOpen=null;
  var v={home:homeView,archive:homeView,cats:catsView,calendar:calView,profile:profileView}[ui.screen]();
  $('#screen').innerHTML=v;
  $('#nav').innerHTML=navHtml();
  var sel=$('#sort');if(sel)sel.value=ui.sort;
  renderLayer();
}
function renderLayer(){
  var w=ui.detail&&wishOf(ui.detail);
  $('#layer').innerHTML=w?'<div class="layer">'+detailView(w)+'</div>':'';
}
function refreshList(){
  var arch=ui.screen==='archive';
  var l=$('#list');if(l)l.innerHTML=listHtml(arch);
  var s=$('#sum');if(s)s.innerHTML=sumHtml(arch);
}

/* sheets */
function openSheet(html){$('#sheet').innerHTML='<div class="scrim" data-a="scrim"><div class="sheet" role="dialog" aria-modal="true">'+html+'</div></div>'}
function closeSheet(){$('#sheet').innerHTML=''}
var tmpPhoto='';
function chipBtn(c,on){return '<button type="button" class="chip k-'+c.color+(on?' on':'')+'" data-a="chip" data-id="'+c.id+'">'+svg(c.icon)+esc(c.name)+'</button>'}

function wishSheet(w){
  var e=w||{name:'',notes:'',link:'',price:'',prio:'mid',status:'want',cats:ui.cat?[ui.cat]:[],date:'',eventId:'',photo:''};
  tmpPhoto=e.photo||'';
  var prio=['low','mid','high'].map(function(k){return '<button type="button" class="'+(e.prio===k?'on':'')+'" data-a="seg" data-v="'+k+'">'+PRIO[k][0]+'</button>'}).join('');
  var st=Object.keys(STAT).map(function(k){return '<option value="'+k+'"'+(e.status===k?' selected':'')+'>'+STAT[k]+'</option>'}).join('');
  var evs='<option value="">Без события</option>'+S.events.map(function(x){return '<option value="'+x.id+'"'+(e.eventId===x.id?' selected':'')+'>'+esc(x.title)+' · '+fmtDate(x.date)+'</option>'}).join('');
  openSheet('<h2>'+(w?'Редактировать желание':'Новое желание')+'</h2>'+
    '<label class="f"><span>Название</span><input id="f-name" value="'+esc(e.name)+'" placeholder="Например, блендер" autocomplete="off"><span class="err" id="f-err" hidden>Введите название</span></label>'+
    '<div class="f"><span>Категории (если не выбрать, будет «Обычный список»)</span><div class="chips" id="f-cats">'+S.cats.map(function(c){return chipBtn(c,e.cats.indexOf(c.id)>-1)}).join('')+'</div></div>'+
    '<div class="row2"><label class="f"><span>Цена, ₸</span><input id="f-price" inputmode="numeric" value="'+(e.price||'')+'" placeholder="0"></label>'+
    '<label class="f"><span>Нужно к дате</span><input id="f-date" type="date" value="'+esc(e.date)+'"></label></div>'+
    '<div class="f"><span>Приоритет</span><div class="seg" id="f-prio">'+prio+'</div></div>'+
    '<div class="row2"><label class="f"><span>Статус</span><select id="f-status">'+st+'</select></label><label class="f"><span>Событие</span><select id="f-event">'+evs+'</select></label></div>'+
    '<label class="f"><span>Ссылка на магазин</span><input id="f-link" type="url" value="'+esc(e.link)+'" placeholder="https://"></label>'+
    (LINK_API?'<button type="button" class="btn block" id="f-fill" data-a="link-fill" style="margin:-4px 0 12px">'+svg('link')+' Заполнить по ссылке</button>':'')+
    '<label class="f"><span>Заметки</span><textarea id="f-notes" placeholder="Размер, цвет, модель">'+esc(e.notes)+'</textarea></label>'+
    '<div class="f"><span>Фото</span><label class="photo"><input id="f-photo" type="file" accept="image/*"><span class="pv" id="f-pv">'+(e.photo?'<img alt="" src="'+e.photo+'">':svg('image'))+'</span><span>Выбрать фото</span></label><button type="button" class="btn block photo-paste" data-a="photo-paste" data-v="f">'+svg('image')+' Вставить из буфера</button><p class="hint">Скопируйте картинку и нажмите кнопку. На компьютере можно просто нажать Ctrl+V или перетащить файл сюда.</p></div>'+
    '<div class="actions"><button class="btn" data-a="close">Отмена</button><button class="btn primary" data-a="save-wish" data-id="'+(w?w.id:'')+'">Сохранить</button></div>');
  if(!w){var n=$('#f-name');if(n)n.focus()}
}
function saveWish(id){
  var name=$('#f-name').value.trim();
  if(!name){$('#f-err').hidden=false;$('#f-name').focus();return}
  var cats=$$('#f-cats .chip.on').map(function(b){return b.dataset.id});
  if(!cats.length)cats=['plain'];
  var pb=$('#f-prio .on');
  var evId=$('#f-event').value,date=$('#f-date').value;
  if(evId&&!date){var ev=evOf(evId);if(ev)date=ev.date}
  var data={name:name,cats:cats,price:Number(String($('#f-price').value).replace(/\D/g,''))||0,date:date,prio:pb?pb.dataset.v:'mid',status:$('#f-status').value,eventId:evId,link:$('#f-link').value.trim(),notes:$('#f-notes').value.trim(),photo:tmpPhoto};
  if(isArch(data)){data.pinned=false;var prev=id?wishOf(id):null;if(!prev||!prev.doneDate)data.doneDate=iso(TODAY)}
  if(id){Object.assign(wishOf(id),data);toast('Сохранено')}
  else{S.wishes.push(Object.assign({id:uid(),t:Date.now(),pinned:false},data));toast('Желание добавлено');if(ui.screen!=='home'&&ui.screen!=='archive')ui.screen='home'}
  touch();closeSheet();render();
}
function catSheet(id){
  var c=id?catOf(id):{name:'',color:'lilac',icon:'tag'};
  openSheet('<h2>'+(id?'Категория':'Новая категория')+'</h2>'+
    '<label class="f"><span>Название</span><input id="c-name" value="'+esc(c.name)+'" placeholder="Например, Дом" autocomplete="off"><span class="err" id="c-err" hidden>Введите название</span></label>'+
    '<div class="f"><span>Цвет</span><div class="swatches" id="c-colors">'+COLORS.map(function(k){return '<button type="button" class="sw k-'+k+(c.color===k?' sel':'')+'" data-a="pick-color" data-v="'+k+'" aria-label="'+k+'"></button>'}).join('')+'</div></div>'+
    '<div class="f"><span>Иконка</span><div class="icons" id="c-icons">'+PICK_ICONS.map(function(k){return '<button type="button" class="'+(c.icon===k?'sel':'')+'" data-a="pick-icon" data-v="'+k+'" aria-label="'+k+'">'+svg(k)+'</button>'}).join('')+'</div></div>'+
    '<div class="actions">'+(id&&id!=='plain'?'<button class="btn danger" data-a="cat-del" data-id="'+id+'">'+svg('trash')+' Удалить</button>':'<button class="btn" data-a="close">Отмена</button>')+
    '<button class="btn primary" data-a="cat-save" data-id="'+(id||'')+'">Сохранить</button></div>');
}
function eventSheet(){
  openSheet('<h2>Новое событие</h2>'+
    '<label class="f"><span>Название</span><input id="e-title" placeholder="Например, день рождения Айдара" autocomplete="off"><span class="err" id="e-err" hidden>Введите название и дату</span></label>'+
    '<div class="row2"><label class="f"><span>Дата</span><input id="e-date" type="date" value="'+(ui.calSel||addDays(7))+'"></label>'+
    '<label class="f"><span>Тип</span><select id="e-type"><option value="birthday">День рождения</option><option value="holiday">Праздник</option></select></label></div>'+
    '<label class="f"><span>Повтор</span><select id="e-yearly"><option value="1">Каждый год</option><option value="0">Один раз</option></select></label>'+
    '<div class="f"><span>Напоминание</span><div class="seg" id="e-rem"><button type="button" data-a="seg" data-v="none">Нет</button><button type="button" data-a="seg" data-v="day">За день</button><button type="button" class="on" data-a="seg" data-v="week">За неделю</button></div></div>'+
    '<div class="actions"><button class="btn" data-a="close">Отмена</button><button class="btn primary" data-a="ev-save">Сохранить</button></div>');
  $('#e-title').focus();
}
function moveSheet(w){
  openSheet('<h2>Переместить в категории</h2><div class="chips" id="f-cats">'+S.cats.map(function(c){return chipBtn(c,w.cats.indexOf(c.id)>-1)}).join('')+'</div>'+
    '<div class="actions"><button class="btn" data-a="close">Отмена</button><button class="btn primary" data-a="move-save">Готово</button></div>');
}
function pickEventSheet(w){
  openSheet('<h2>Добавить в событие</h2>'+S.events.slice().sort(function(a,b){return a.date<b.date?-1:1}).map(function(e){
    return '<button class="row" data-a="set-event" data-id="'+e.id+'"><span class="grow"><b>'+esc(e.title)+'</b><small>'+fmtDate(e.date)+'</small></span>'+(w.eventId===e.id?svg('check'):'')+'</button>';
  }).join('')+'<button class="btn block" data-a="set-event" data-id="">Убрать из события</button>');
}
var pinnedList=function(){return S.wishes.filter(function(w){return w.pinned&&!isArch(w)})};
function pinSheet(w){
  openSheet('<h2>Закреплено три желания</h2>'+
    '<p style="margin:0 0 12px;color:var(--muted)">Чтобы закрепить «'+esc(w.name)+'», открепите одно из этих.</p>'+
    pinnedList().map(function(p){return '<button class="row" data-a="swap-pin" data-id="'+p.id+'"><span class="grow"><b>'+esc(p.name)+'</b><small>Открепить это</small></span>'+svg('pin')+'</button>'}).join('')+
    '<div class="actions"><button class="btn wide" data-a="close">Не закреплять</button></div>');
}
function attachSheet(evId){
  var l=S.wishes.filter(function(w){return !isArch(w)&&w.eventId!==evId});
  openSheet('<h2>Какое желание добавить?</h2>'+(l.length?l.map(function(w){return '<button class="row" data-a="attach" data-id="'+w.id+'" data-ev="'+evId+'"><span class="grow"><b>'+esc(w.name)+'</b><small>'+(w.price?fmtPrice(w.price):'')+'</small></span>'+svg('plus')+'</button>'}).join(''):'<div class="empty">Все желания уже привязаны.</div>'));
}
function exportSheet(){
  var groups=S.cats.map(function(c){return {c:c,l:S.wishes.filter(function(w){return w.cats.indexOf(c.id)>-1&&!isArch(w)})}}).filter(function(g){return g.l.length});
  openSheet('<h2>Экспорт списка</h2>'+
    '<div class="xp"><h3>Мой список желаний</h3><div class="sub">Wish&amp;Aim · '+fmtDate(iso(TODAY))+'</div>'+
    groups.map(function(g){return '<h4 class="k-'+g.c.color+'" style="color:var(--kf)">'+esc(g.c.name)+'</h4><ul>'+g.l.map(function(w){return '<li><span>'+esc(w.name)+'</span><span>'+(w.price?fmtPrice(w.price):'')+'</span></li>'}).join('')+'</ul>'}).join('')+'</div>'+
    '<p class="sub" style="color:var(--muted);font-size:12px;margin:0 0 12px">Список копируется текстом. Оформление картинкой или PDF добавим позже.</p>'+
    '<div class="actions"><button class="btn primary" data-a="copy-list">Скопировать текст</button>'+(navigator.share?'<button class="btn" data-a="share-list">Поделиться</button>':'<button class="btn" data-a="close">Закрыть</button>')+'</div>');
}
function drawer(){
  $('#drawer').innerHTML='<div class="drawer" data-a="drawer-close"><nav><h2>Wish<span>&amp;</span>Aim</h2>'+
    '<button data-a="goto" data-id="calendar">'+svg('cal')+' Календарь событий</button>'+
    '<button data-a="goto" data-id="archive">'+svg('star')+' Исполнено</button>'+
    '<button data-a="export-open">'+svg('export')+' Экспорт списка</button><span class="grow"></span>'+
    '<button data-a="goto" data-id="profile">'+svg('user')+' Профиль и настройки</button></nav></div>';
}

/* карточка для сторис и поста: рисуется в браузере, на сервер ничего не уходит */
var CARD_FMT={story:{w:1080,h:1920,name:'Сторис'},post:{w:1080,h:1350,name:'Пост 4:5'},square:{w:1080,h:1080,name:'Квадрат 1:1'}};
var CARD_STYLES={pastel:'Пастель',polaroid:'Полароид',photo:'Фото',text:'Текст'};
var CARD_PAL={pink:['#FBE1EA','#B03A68'],peach:['#FDE4D3','#B5551F'],butter:['#FAF0C8','#8A6A0A'],mint:['#D9F2E4','#2B7A52'],sky:['#D8EAFB','#2A6AA8'],lilac:['#E6E0FA','#5B49B8']};
var CF='Onest, "Segoe UI", system-ui, sans-serif',CD='Unbounded, Onest, system-ui, sans-serif',CARD_DARK='#25232F',CARD_ACC='#6E7BE8';
var cardState={id:null,fmt:'story',style:'pastel',blob:null,seq:0};
function cardLayout(f){
  return f==='story'?{P:84,title:88,tl:3,date:40,note:48,nl:3,photoH:1000,gap:64,pol:780,polW:860,polT:52,polD:32,txt:112,txl:5}
    :f==='post'?{P:72,title:76,tl:2,date:36,note:42,nl:2,photoH:680,gap:48,pol:560,polW:640,polT:44,polD:28,txt:100,txl:4}
    :{P:64,title:62,tl:2,date:32,note:36,nl:2,photoH:470,gap:38,pol:440,polW:520,polT:38,polD:26,txt:84,txl:3};
}
function hexMix(a,b,t){
  function p(h){return [1,3,5].map(function(i){return parseInt(h.substr(i,2),16)})}
  var x=p(a),y=p(b);
  return 'rgb('+x.map(function(v,i){return Math.round(v+(y[i]-v)*t)}).join(',')+')';
}
function longDate(s){var d=parse(s);return d.getDate()+' '+MONG[d.getMonth()]+' '+d.getFullYear()}
function rrPath(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function drawCover(c,im,x,y,w,h,r){
  c.save();rrPath(c,x,y,w,h,r||0);c.clip();
  var k=Math.max(w/im.width,h/im.height),iw=im.width*k,ih=im.height*k;
  c.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih);c.restore();
}
function loadImg(src,cb){
  return new Promise(function(res){
    if(!src){res(null);return}
    var im=new Image();im.onload=function(){res(im)};im.onerror=function(){res(null)};im.src=src;
  });
}
function iconImg(name,color,sw){
  return loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 24 24" fill="none" stroke="'+color+'" stroke-width="'+(sw||1.5)+'" stroke-linecap="round" stroke-linejoin="round">'+(IC[name]||IC.tag)+'</svg>'));
}
function wrapLines(c,text,maxW,maxLines){
  var words=String(text).replace(/\s+/g,' ').trim().split(' '),out=[],cur='';
  words.forEach(function(wd){
    while(wd&&c.measureText(wd).width>maxW){
      var k=wd.length;while(k>1&&c.measureText(wd.slice(0,k)).width>maxW)k--;
      if(cur){out.push(cur);cur=''}
      out.push(wd.slice(0,k));wd=wd.slice(k);
    }
    if(!wd)return;
    var t=cur?cur+' '+wd:wd;
    if(c.measureText(t).width<=maxW)cur=t;else{out.push(cur);cur=wd}
  });
  if(cur)out.push(cur);
  var cut=out.length>maxLines;
  if(cut){
    out=out.slice(0,maxLines);var l=out[maxLines-1];
    while(l.length>1&&c.measureText(l+'…').width>maxW)l=l.slice(0,-1);
    out[maxLines-1]=l.replace(/\s+$/,'')+'…';
  }
  return {lines:out,cut:cut};
}
/* подбирает размер шрифта, чтобы текст влез в заданное число строк */
function fitText(c,text,weight,size,minSize,maxW,maxLines,family){
  var s=size,r;
  for(;;){
    c.font=weight+' '+s+'px '+family;
    r=wrapLines(c,text,maxW,maxLines);
    if(!r.cut||s<=minSize)break;
    s-=4;
  }
  return {size:s,lines:r.lines,lh:Math.round(s*1.16)};
}
function drawLines(c,t,x,y,align){
  c.textAlign=align||'left';c.font=t.font;
  t.lines.forEach(function(l,i){c.fillText(l,x,y+i*t.lh)});
}
function drawLogo(c,x,y,size,color,accent,align){
  c.font='500 '+size+'px '+CD;c.textAlign='left';
  var a=c.measureText('Wish').width,b=c.measureText('&').width,d=c.measureText('Aim').width,tot=a+b+d;
  var sx=align==='center'?x-tot/2:align==='right'?x-tot:x;
  c.fillStyle=color;c.fillText('Wish',sx,y);
  c.fillStyle=accent;c.fillText('&',sx+a,y);
  c.fillStyle=color;c.fillText('Aim',sx+a+b,y);
}
function cardBg(c,W,H,bg,deep){
  var g=c.createLinearGradient(0,0,W*.35,H);
  g.addColorStop(0,hexMix(bg,'#FFFFFF',.6));g.addColorStop(1,deep?hexMix(bg,'#000000',.06):bg);
  c.fillStyle=g;c.fillRect(0,0,W,H);
}
function cardBlobs(c,W,H,col){
  c.save();c.globalAlpha=.4;c.fillStyle=col;
  c.beginPath();c.arc(W*.95,H*.05,W*.32,0,7);c.fill();
  c.beginPath();c.arc(W*.02,H*.97,W*.28,0,7);c.fill();
  c.restore();
}
function makeCard(w,fmt,style){
  var F=CARD_FMT[fmt],L=cardLayout(fmt),W=F.w,H=F.h;
  var cat=catOf(w.cats[0])||S.cats[0]||{color:'lilac',icon:'tag'},pal=CARD_PAL[cat.color]||CARD_PAL.lilac,bg=pal[0],ink=pal[1];
  var dstr=(w.status==='gifted'?'Подарили':'Исполнилось')+' · '+longDate(w.doneDate||iso(TODAY));
  var note=(w.doneNote||'').trim(),title=w.name||'',pic=w.donePhoto||w.photo||'';
  var sample=title+note+dstr+'Wish&Aim ЁёЙй 0123456789';
  var fonts=(document.fonts&&document.fonts.load)?Promise.race([
    Promise.all(['400 40px Onest','500 40px Onest','600 40px Onest','500 40px Unbounded'].map(function(s){return document.fonts.load(s,sample)})),
    new Promise(function(r){setTimeout(r,2500)})]).catch(function(){}):Promise.resolve();
  return Promise.all([fonts,loadImg(pic),iconImg(cat.icon,ink,1.5)]).then(function(r){
    var photo=r[1],icon=r[2],cv=document.createElement('canvas');
    cv.width=W;cv.height=H;
    var c=cv.getContext('2d');c.textBaseline='alphabetic';
    var P=L.P,bw=W-2*P;
    var noteMix=hexMix(ink,CARD_DARK,.45);
    function textBlock(x,yTop,maxW,align,cTitle,cDate,cNote,titleSize,titleLines){
      var y=yTop;
      c.font='500 '+L.date+'px '+CF;c.fillStyle=cDate;c.textAlign=align;
      y+=L.date;c.fillText(dstr,x,y);y+=26;
      var t=fitText(c,title,'600',titleSize||L.title,44,maxW,titleLines||L.tl,CF);t.font='600 '+t.size+'px '+CF;
      c.fillStyle=cTitle;y+=t.size*.86;drawLines(c,t,x,y,align);y+=(t.lines.length-1)*t.lh+t.size*.3;
      if(note){
        var n=fitText(c,note,'400',L.note,30,maxW,L.nl,CF);n.font='400 '+n.size+'px '+CF;
        c.fillStyle=cNote;y+=26+n.size*.86;drawLines(c,n,x,y,align);y+=(n.lines.length-1)*n.lh+n.size*.3;
      }
      return y;
    }
    function placeholder(x,y,w2,h2,r2,col){
      c.fillStyle=col;rrPath(c,x,y,w2,h2,r2);c.fill();
      if(icon){var s=Math.min(w2,h2)*.5;c.drawImage(icon,x+(w2-s)/2,y+(h2-s)/2,s,s)}
    }
    if(style==='pastel'){
      cardBg(c,W,H,bg,false);cardBlobs(c,W,H,'#FFFFFF');
      var py=P+(fmt==='story'?30:0);
      if(photo){
        c.save();c.shadowColor='rgba(40,30,90,.18)';c.shadowBlur=40;c.shadowOffsetY=16;c.fillStyle='#fff';rrPath(c,P,py,bw,L.photoH,56);c.fill();c.restore();
        drawCover(c,photo,P,py,bw,L.photoH,56);
      }else placeholder(P,py,bw,L.photoH,56,hexMix(bg,'#FFFFFF',.55));
      textBlock(P,py+L.photoH+L.gap,bw,'left',CARD_DARK,ink,noteMix);
      drawLogo(c,P,H-P,34,ink,CARD_ACC,'left');
    }else if(style==='polaroid'){
      cardBg(c,W,H,bg,true);cardBlobs(c,W,H,'#FFFFFF');
      var pad=40,s=L.pol,cw=L.polW;
      c.font='600 '+L.polT+'px '+CF;
      var tt=fitText(c,title,'600',L.polT,30,cw-2*pad,2,CF);
      var capH=30+tt.size*.9+(tt.lines.length-1)*tt.lh+14+L.polD*1.2+pad;
      var chH=pad+s+capH,nT=null;
      if(note){nT=fitText(c,note,'400',L.note,30,bw,L.nl,CF)}
      var total=chH+(nT?56+nT.size*.9+(nT.lines.length-1)*nT.lh:0);
      var availTop=P+10,availBot=H-P-70,y0=availTop+Math.max(0,(availBot-availTop-total)/2);
      c.save();c.translate(W/2,y0+chH/2);c.rotate(-.035);
      c.shadowColor='rgba(40,30,90,.25)';c.shadowBlur=50;c.shadowOffsetY=22;c.fillStyle='#FFFFFF';rrPath(c,-cw/2,-chH/2,cw,chH,22);c.fill();
      c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;
      if(photo)drawCover(c,photo,-cw/2+pad,-chH/2+pad,s,s,10);else placeholder(-cw/2+pad,-chH/2+pad,s,s,10,hexMix(bg,'#FFFFFF',.3));
      var ty=-chH/2+pad+s+30+tt.size*.86;
      c.fillStyle=CARD_DARK;tt.font='600 '+tt.size+'px '+CF;drawLines(c,tt,0,ty,'center');
      ty+=(tt.lines.length-1)*tt.lh+14+L.polD;
      c.font='500 '+L.polD+'px '+CF;c.fillStyle='#85829A';c.textAlign='center';c.fillText(dstr,0,ty);
      c.restore();
      if(nT){nT.font='400 '+nT.size+'px '+CF;c.fillStyle=noteMix;drawLines(c,nT,W/2,y0+chH+56+nT.size*.86,'center')}
      drawLogo(c,W/2,H-P,34,ink,CARD_ACC,'center');
    }else if(style==='photo'){
      var white=!!photo;
      if(photo){
        drawCover(c,photo,0,0,W,H,0);
        var g=c.createLinearGradient(0,H*.42,0,H);g.addColorStop(0,'rgba(20,18,30,0)');g.addColorStop(1,'rgba(20,18,30,.86)');c.fillStyle=g;c.fillRect(0,0,W,H);
        var g2=c.createLinearGradient(0,0,0,300);g2.addColorStop(0,'rgba(20,18,30,.45)');g2.addColorStop(1,'rgba(20,18,30,0)');c.fillStyle=g2;c.fillRect(0,0,W,300);
      }else{
        cardBg(c,W,H,bg,true);cardBlobs(c,W,H,'#FFFFFF');
        if(icon){var big=W*.95;c.save();c.globalAlpha=.22;c.drawImage(icon,(W-big)/2,H*.08,big,big);c.restore()}
      }
      /* считаем высоту нижнего блока, чтобы прижать его к низу */
      c.font='600 '+(L.title+8)+'px '+CF;
      var t2=fitText(c,title,'600',L.title+8,48,bw,L.tl,CF),n2=null;
      if(note)n2=fitText(c,note,'400',L.note,30,bw,L.nl,CF);
      var hTot=L.date+26+t2.size*.86+(t2.lines.length-1)*t2.lh+t2.size*.3+(n2?26+n2.size*.86+(n2.lines.length-1)*n2.lh+n2.size*.3:0);
      var yTop=H-P-hTot-(fmt==='story'?40:10);
      c.font='500 '+L.date+'px '+CF;c.textAlign='left';c.fillStyle=white?'rgba(255,255,255,.85)':ink;
      var yy=yTop+L.date;c.fillText(dstr,P,yy);yy+=26+t2.size*.86;
      t2.font='600 '+t2.size+'px '+CF;c.fillStyle=white?'#FFFFFF':CARD_DARK;drawLines(c,t2,P,yy,'left');
      yy+=(t2.lines.length-1)*t2.lh+t2.size*.3;
      if(n2){n2.font='400 '+n2.size+'px '+CF;c.fillStyle=white?'rgba(255,255,255,.92)':noteMix;yy+=26+n2.size*.86;drawLines(c,n2,P,yy,'left')}
      drawLogo(c,P,P+34,34,white?'#FFFFFF':ink,white?'#C9CFFF':CARD_ACC,'left');
    }else{
      cardBg(c,W,H,bg,true);cardBlobs(c,W,H,'#FFFFFF');
      if(icon){var bg2=W*1.05;c.save();c.globalAlpha=.16;c.drawImage(icon,W-bg2*.78,H-bg2*.9,bg2,bg2);c.restore()}
      c.font='500 '+L.date+'px '+CF;var dw=c.measureText(dstr).width+56;
      c.fillStyle=hexMix(bg,ink,.16);rrPath(c,P,P+20,dw,L.date+34,(L.date+34)/2);c.fill();
      c.fillStyle=ink;c.textAlign='left';c.fillText(dstr,P+28,P+20+L.date+8);
      var tx=fitText(c,title,'600',L.txt,56,bw,L.txl,CF);tx.font='600 '+tx.size+'px '+CF;
      var nx=note?fitText(c,note,'400',L.note+4,32,bw,L.nl+1,CF):null;
      var hh=tx.size*.86+(tx.lines.length-1)*tx.lh+50+(nx?40+nx.size*.86+(nx.lines.length-1)*nx.lh:0);
      var top=P+20+L.date+34+40,bot=H-P-90,ys=top+Math.max(0,(bot-top-hh)/2);
      c.fillStyle=CARD_DARK;var y3=ys+tx.size*.86;drawLines(c,tx,P,y3,'left');y3+=(tx.lines.length-1)*tx.lh+34;
      c.fillStyle=ink;rrPath(c,P,y3,110,10,5);c.fill();
      if(nx){nx.font='400 '+nx.size+'px '+CF;c.fillStyle=noteMix;y3+=40+nx.size*.86;drawLines(c,nx,P,y3,'left')}
      drawLogo(c,P,H-P,34,ink,CARD_ACC,'left');
    }
    return cv;
  });
}
function cardSheetHtml(){
  function seg(id,act,map,cur){
    return '<div class="seg" id="'+id+'">'+Object.keys(map).map(function(k){var n=typeof map[k]==='string'?map[k]:map[k].name;return '<button type="button" class="'+(cur===k?'on':'')+'" data-a="'+act+'" data-v="'+k+'">'+n+'</button>'}).join('')+'</div>';
  }
  return '<h2>Карточка для сторис и поста</h2>'+
    '<div class="cardprev"><canvas id="sc-cv" width="1080" height="1920" aria-label="Предпросмотр карточки"></canvas></div>'+
    '<div class="f"><span>Формат</span>'+seg('sc-fmt','sc-fmt',CARD_FMT,cardState.fmt)+'</div>'+
    '<div class="f"><span>Стиль</span>'+seg('sc-style','sc-style',CARD_STYLES,cardState.style)+'</div>'+
    '<div class="actions"><button class="btn" data-a="sc-save">Скачать PNG</button><button class="btn primary" data-a="sc-share">'+svg('share')+' Поделиться</button></div>'+
    '<p class="cardhint">Картинка рисуется на вашем устройстве. Выложить её в Instagram нужно самим: приложение отдаёт файл.</p>';
}
function openCard(w){
  var st=S.settings||{};
  cardState={id:w.id,fmt:CARD_FMT[st.cardFmt]?st.cardFmt:'story',style:CARD_STYLES[st.cardStyle]?st.cardStyle:'pastel',blob:null,seq:0};
  openSheet(cardSheetHtml());drawCard();
}
function drawCard(){
  var w=wishOf(cardState.id);if(!w)return;
  var seq=++cardState.seq;cardState.blob=null;
  var pv=$('#sc-cv');if(pv)pv.classList.add('busy');
  makeCard(w,cardState.fmt,cardState.style).then(function(cv){
    if(seq!==cardState.seq)return;
    var p=$('#sc-cv');if(!p)return;
    p.width=cv.width;p.height=cv.height;p.getContext('2d').drawImage(cv,0,0);p.classList.remove('busy');
    if(cv.toBlob)cv.toBlob(function(b){if(seq===cardState.seq)cardState.blob=b},'image/png');
  }).catch(function(){toast('Не удалось нарисовать карточку')});
}
function cardFile(){
  if(!cardState.blob)return null;
  var w=wishOf(cardState.id),name='wish-aim-'+((w&&w.doneDate)||iso(TODAY))+'-'+cardState.fmt+'.png';
  try{return new File([cardState.blob],name,{type:'image/png'})}catch(e){cardState.blob.name=name;return cardState.blob}
}
function downloadCard(f){
  var u=URL.createObjectURL(f),a=document.createElement('a');
  a.href=u;a.download=f.name||'wish-aim.png';document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(u)},4000);toast('Картинка сохранена');
}
function shareCard(){
  var f=cardFile(),w=wishOf(cardState.id);
  if(!f){toast('Картинка ещё рисуется, секунду');return}
  if(navigator.share&&navigator.canShare&&navigator.canShare({files:[f]})){
    navigator.share({files:[f],title:w?w.name:'Wish&Aim'}).catch(function(e){if(!e||e.name!=='AbortError')downloadCard(f)});
  }else downloadCard(f);
}
function cardPick(kind,v,t){
  if(kind==='fmt'){if(!CARD_FMT[v])return;cardState.fmt=v;S.settings.cardFmt=v}
  else{if(!CARD_STYLES[v])return;cardState.style=v;S.settings.cardStyle=v}
  $$('.seg button',t.parentNode).forEach(function(b){b.classList.toggle('on',b===t)});
  save();drawCard();
}

/* fulfilled wishes */
var tmpDonePhoto='';
function doneSheet(w){
  var again=isArch(w);
  tmpDonePhoto=again?(w.donePhoto||''):'';
  var date=again&&w.doneDate?w.doneDate:iso(TODAY);
  var gifted=w.status==='gifted';
  openSheet('<h2>'+(again?'Исполненное желание':'Ура, исполнилось!')+'</h2>'+
    '<p style="margin:0 0 14px;color:var(--muted)">'+esc(w.name)+'</p>'+
    '<div class="f"><span>Фото (по желанию)</span><label class="photo"><input id="d-photo" type="file" accept="image/*"><span class="pv" id="d-pv">'+(tmpDonePhoto?'<img alt="" src="'+tmpDonePhoto+'">':svg('image'))+'</span><span>'+(tmpDonePhoto?'Заменить фото':'Добавить фото')+'</span></label><button type="button" class="btn block photo-paste" data-a="photo-paste" data-v="d">'+svg('image')+' Вставить из буфера</button><p class="hint">Скопируйте картинку и нажмите кнопку. На компьютере можно просто нажать Ctrl+V или перетащить файл сюда.</p></div>'+
    '<label class="f"><span>Когда</span><input id="d-date" type="date" value="'+esc(date)+'" max="'+iso(TODAY)+'"></label>'+
    '<div class="f"><span>Как исполнилось</span><div class="seg" id="d-by"><button type="button" class="'+(gifted?'':'on')+'" data-a="seg" data-v="bought">Взял себе</button><button type="button" class="'+(gifted?'on':'')+'" data-a="seg" data-v="gifted">Подарили</button></div></div>'+
    '<label class="f"><span>Подпись (по желанию)</span><input id="d-note" maxlength="80" value="'+esc(again?w.doneNote:'')+'" placeholder="Например, наконец-то!" autocomplete="off"></label>'+
    '<div class="actions"><button class="btn" data-a="close">Отмена</button><button class="btn primary" data-a="done-save" data-id="'+w.id+'">Сохранить</button></div>');
}
function saveDone(id){
  var w=wishOf(id);if(!w)return;
  var again=isArch(w);
  var today=iso(TODAY),d=$('#d-date').value||today;
  if(d>today)d=today;
  var by=$('#d-by .on');
  w.status=by?by.dataset.v:'bought';
  w.doneDate=d;w.doneNote=$('#d-note').value.trim();w.donePhoto=tmpDonePhoto;w.pinned=false;
  tmpDonePhoto='';
  touch();closeSheet();
  if(again){render();toast('Сохранено');return}
  stopDel();ui.detail=null;ui.confirmDel=false;
  render();confetti();toast('Желание исполнилось');
}
function resizePhoto(file,max,cb){
  var fr=new FileReader();
  fr.onload=function(){
    var im=new Image();
    im.onload=function(){
      var k=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');
      cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);
      cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
      cb(cv.toDataURL('image/jpeg',.82));
    };
    im.onerror=function(){toast('Не удалось открыть фото')};
    im.src=fr.result;
  };
  fr.readAsDataURL(file);
}
function confetti(){
  if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var host=$('#phone'),layer=document.createElement('div');
  layer.className='confetti';layer.setAttribute('aria-hidden','true');
  var cols=['#F28CB1','#FFB38A','#F4D35E','#7FD8A6','#7DB7F0','#A99BF0'],h='';
  for(var i=0;i<36;i++){
    var c=cols[i%6],w=6+Math.random()*6;
    h+='<i style="left:'+(Math.random()*100).toFixed(1)+'%;width:'+w.toFixed(1)+'px;height:'+(w*1.6).toFixed(1)+'px;background:'+c+';animation-duration:'+(1.6+Math.random()*1.1).toFixed(2)+'s;animation-delay:'+(Math.random()*.5).toFixed(2)+'s;--r:'+Math.round(Math.random()*360)+'deg"></i>';
  }
  layer.innerHTML=h;host.appendChild(layer);
  setTimeout(function(){layer.remove()},3400);
}
var delTimer=null;
function stopDel(){clearInterval(delTimer);delTimer=null;ui.delLeft=0}
function startDel(){
  stopDel();ui.delLeft=3;
  delTimer=setInterval(function(){
    ui.delLeft--;
    var b=$('#layer [data-a=del-yes]');
    if(ui.delLeft<=0){stopDel();if(b){b.textContent='Удалить насовсем';b.disabled=false}}
    else if(b){b.textContent='Удалить насовсем · '+ui.delLeft}
  },1000);
}

/* actions */
function go(id){
  if(id==='calendar'&&ui.screen!=='calendar'){
    var inMonth=S.events.some(function(e){var d=parse(e.date);return d.getFullYear()===ui.calY&&d.getMonth()===ui.calM});
    var next=S.events.filter(function(e){return daysLeft(e.date)>=0}).sort(function(a,b){return a.date<b.date?-1:1})[0];
    if(!inMonth&&next){var nd=parse(next.date);ui.calY=nd.getFullYear();ui.calM=nd.getMonth()}
    ui.calSel=null;
  }
  stopDel();ui.screen=id;ui.detail=null;ui.confirmDel=false;ui.confirmReset=false;if(id!=='home'&&id!=='archive'){ui.searchOpen=false}$('#drawer').innerHTML='';closeSheet();render()}
/* порядок желаний: тянем за значок справа, режим «Мой порядок» */
function applyOrder(ids){
  var key=function(w){return w.ord!=null?w.ord:-1};
  var G=S.wishes.filter(function(w){return !isArch(w)}).sort(function(a,b){return key(a)-key(b)||b.t-a.t});
  var pos=[];G.forEach(function(w,i){if(ids.indexOf(w.id)>-1)pos.push(i)});
  ids.forEach(function(id,k){G[pos[k]]=wishOf(id)});
  G.forEach(function(w,i){if(w.ord!==i)w.ord=i});
  touch();render();
}
var drag=null;
function dragUpdate(){
  var d=drag;if(!d)return;
  var tr=d.y-d.y0+(d.sc.scrollTop-d.sc0);
  d.box.style.transform='translateY('+tr+'px)';
  var c=d.rects[d.idx].top+d.sc0+d.h/2+tr,to=0;
  d.rects.forEach(function(r,j){if(j!==d.idx&&r.top+d.sc0+r.h/2<c)to++});
  d.to=to;
  d.items.forEach(function(el,j){
    if(j===d.idx)return;
    var m=0;
    if(d.idx<to&&j>d.idx&&j<=to)m=-d.step;
    else if(d.idx>to&&j>=to&&j<d.idx)m=d.step;
    el.style.transform=m?'translateY('+m+'px)':'';
  });
}
function dragTick(){
  var d=drag;if(!d)return;
  var r=d.sc.getBoundingClientRect(),v=0;
  if(d.y<r.top+70)v=-Math.min(14,(r.top+70-d.y)/5);
  else if(d.y>r.bottom-70)v=Math.min(14,(d.y-(r.bottom-70))/5);
  if(v){d.sc.scrollTop+=v;dragUpdate()}
  d.raf=requestAnimationFrame(dragTick);
}
document.addEventListener('pointerdown',function(e){
  var h=e.target.closest&&e.target.closest('.drag-h');if(!h)return;
  var box=h.closest('.swipe'),items=[].slice.call(document.querySelectorAll('#list .swipe')),idx=items.indexOf(box);
  if(idx<0)return;
  e.preventDefault();
  if(typeof swClose==='function')swClose();
  var sc=$('.scroll');
  drag={pid:e.pointerId,box:box,items:items,idx:idx,to:idx,y0:e.clientY,y:e.clientY,sc:sc,sc0:sc.scrollTop,h:box.offsetHeight,step:box.offsetHeight+10,
    rects:items.map(function(el){var r=el.getBoundingClientRect();return {top:r.top,h:r.height}})};
  try{h.setPointerCapture(e.pointerId)}catch(x){}
  box.classList.add('drag');
  items.forEach(function(el,j){if(j!==idx)el.style.transition='transform .15s ease-out'});
  drag.raf=requestAnimationFrame(dragTick);
});
document.addEventListener('pointermove',function(e){
  if(!drag||e.pointerId!==drag.pid)return;
  drag.y=e.clientY;dragUpdate();
});
function dragEnd(e,commit){
  if(!drag||e.pointerId!==drag.pid)return;
  var d=drag;drag=null;cancelAnimationFrame(d.raf);
  d.box.classList.remove('drag');
  d.items.forEach(function(el){el.style.transform='';el.style.transition=''});
  if(commit&&d.to!==d.idx){
    var ids=d.items.map(function(el){return el.querySelector('.wish').dataset.id});
    var moved=ids.splice(d.idx,1)[0];ids.splice(d.to,0,moved);
    applyOrder(ids);
  }
}
document.addEventListener('pointerup',function(e){dragEnd(e,true)});
document.addEventListener('pointercancel',function(e){dragEnd(e,false)});

/* swipe right on a wish in the list: shows a delete button */
var SW_W=96,swipe=null,swipeOpen=null,swallow=false;
function swSet(card,x,anim){card.style.transition=anim?'transform .2s ease-out':'none';card.style.transform=x?'translateX('+x+'px)':'';card.parentNode.classList.toggle('on',x>0)}
function swClose(){if(swipeOpen){swSet(swipeOpen,0,true);swipeOpen=null}}
document.addEventListener('pointerdown',function(e){
  if(e.pointerType==='mouse'&&e.button!==0)return;
  swallow=false;
  if(e.target.closest&&e.target.closest('.drag-h'))return;
  var card=e.target.closest&&e.target.closest('.swipe .wish');
  if(swipeOpen&&swipeOpen!==card&&!(e.target.closest&&e.target.closest('.sw-del')))swClose();
  if(!card){swipe=null;return}
  swipe={card:card,x:e.clientX,y:e.clientY,base:swipeOpen===card?SW_W:0,drag:false,id:e.pointerId};
});
document.addEventListener('pointermove',function(e){
  if(!swipe||e.pointerId!==swipe.id)return;
  var dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
  if(!swipe.drag){
    if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){swipe=null;return}
    if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.4)return;
    swipe.drag=true;try{swipe.card.setPointerCapture(e.pointerId)}catch(x){}
    if(swipeOpen&&swipeOpen!==swipe.card)swClose();
  }
  swSet(swipe.card,Math.max(0,Math.min(SW_W+16,swipe.base+dx)),false);
});
function swEnd(e){
  if(!swipe||e.pointerId!==swipe.id)return;
  var s0=swipe;swipe=null;
  if(!s0.drag)return;
  var m=new WebKitCSSMatrix(getComputedStyle(s0.card).transform).m41,open=m>SW_W/2;
  swSet(s0.card,open?SW_W:0,true);swipeOpen=open?s0.card:null;
  swallow=true;
}
document.addEventListener('pointerup',swEnd);
document.addEventListener('pointercancel',swEnd);
document.addEventListener('click',function(ev){
  if(swallow){ev.stopPropagation();ev.preventDefault();swallow=false;return}
  var c=ev.target.closest&&ev.target.closest('.swipe .wish');
  if(c&&swipeOpen===c){ev.stopPropagation();ev.preventDefault();swClose()}
},true);
document.addEventListener('click',function(ev){
  var t=ev.target.closest('[data-a]');
  if(!t)return;
  var a=t.dataset.a,id=t.dataset.id,v=t.dataset.v;
  if(a==='scrim'||a==='drawer-close'){if(ev.target!==t)return}
  var w=ui.detail?wishOf(ui.detail):null;
  if(a.indexOf('sync-')===0){if(window.WishSync)WishSync.act(a);return}
  switch(a){
    case 'scrim':closeSheet();break;
    case 'close':closeSheet();break;
    case 'drawer-close':$('#drawer').innerHTML='';break;
    case 'drawer':drawer();break;
    case 'goto':go(id);break;
    case 'search':ui.searchOpen=!ui.searchOpen;if(!ui.searchOpen){ui.q=''}render();if(ui.searchOpen){var q=$('#q');if(q)q.focus()}break;
    case 'cat':swipeOpen=null;ui.cat=id||null;render();break;
    case 'add':wishSheet(null);break;
    case 'open':stopDel();ui.detail=id;ui.confirmDel=false;renderLayer();break;
    case 'close-detail':stopDel();ui.detail=null;ui.confirmDel=false;render();break;
    case 'edit':if(w)wishSheet(w);break;
    case 'share':if(w)openCard(w);break;
    case 'sc-fmt':cardPick('fmt',v,t);break;
    case 'sc-style':cardPick('style',v,t);break;
    case 'sc-share':shareCard();break;
    case 'sc-save':var cf=cardFile();if(cf)downloadCard(cf);else toast('Картинка ещё рисуется, секунду');break;
    case 'fulfill':if(w)doneSheet(w);break;
    case 'done-save':saveDone(id);break;
    case 'status':if(w){var was=isArch(w);w.status=v;if(isArch(w))w.pinned=false;touch();toast(was&&v==='want'?'Желание вернулось в список':'Статус: '+STAT[v]);if(was&&v==='want'){stopDel();ui.confirmDel=false;ui.detail=null}render()}break;
    case 'pin':if(w&&!isArch(w)){
      if(w.pinned){w.pinned=false;touch();render();toast('Откреплено')}
      else if(pinnedList().length>=3){pinSheet(w)}
      else{w.pinned=true;touch();render();toast('Закреплено')}
    }break;
    case 'swap-pin':{var old=wishOf(id);if(old)old.pinned=false;if(w)w.pinned=true;touch();closeSheet();render();toast('Закреплено')}break;
    case 'view':if(ui.view!==v){ui.view=v;ui.tgtSel=null;S.settings.view=v;save();render()}break;
    case 'tgt':if(ui.tgtSel===id){ui.detail=id;ui.confirmDel=false;renderLayer()}else{ui.tgtSel=id;refreshTarget()}break;
    case 'tgt-clear':if(ui.tgtSel){ui.tgtSel=null;refreshTarget()}break;
    case 'del':ui.confirmDel=true;if(w&&isArch(w))startDel();renderLayer();break;
    case 'link-fill':fillFromLink();break;
    case 'photo-paste':pasteFromClipboard(v==='d');break;
    case 'swipe-del':if(id){S.wishes=S.wishes.filter(function(x){return x.id!==id});touch();render();toast('Желание удалено')}break;
    case 'del-no':stopDel();ui.confirmDel=false;renderLayer();break;
    case 'del-yes':if(w&&!(ui.delLeft>0)){stopDel();S.wishes=S.wishes.filter(function(x){return x.id!==w.id});ui.detail=null;ui.confirmDel=false;touch();toast('Желание удалено');render()}break;
    case 'move':if(w)moveSheet(w);break;
    case 'move-save':if(w){var c=$$('#f-cats .chip.on').map(function(b){return b.dataset.id});w.cats=c.length?c:['plain'];touch();closeSheet();render();toast('Категории обновлены')}break;
    case 'pick-event':if(w)pickEventSheet(w);break;
    case 'set-event':if(w){w.eventId=id;if(id){var e=evOf(id);if(e&&!w.date)w.date=e.date}touch();closeSheet();render();toast(id?'Добавлено в событие':'Убрано из события')}break;
    case 'chip':t.classList.toggle('on');break;
    case 'seg':$$('.seg button',t.parentNode).forEach(function(b){b.classList.remove('on')});t.classList.add('on');break;
    case 'save-wish':saveWish(id);break;
    case 'cat-new':catSheet(null);break;
    case 'cat-edit':catSheet(id);break;
    case 'pick-color':$$('#c-colors .sw').forEach(function(b){b.classList.remove('sel')});t.classList.add('sel');break;
    case 'pick-icon':$$('#c-icons button').forEach(function(b){b.classList.remove('sel')});t.classList.add('sel');break;
    case 'cat-save':
      var nm=$('#c-name').value.trim();if(!nm){$('#c-err').hidden=false;$('#c-name').focus();break}
      var col=$('#c-colors .sel'),ic=$('#c-icons .sel');
      var d={name:nm,color:col?col.dataset.v:'lilac',icon:ic?ic.dataset.v:'tag'};
      if(id){Object.assign(catOf(id),d)}else{S.cats.push(Object.assign({id:uid()},d))}
      touch();closeSheet();render();toast('Категория сохранена');break;
    case 'cat-del':
      S.cats=S.cats.filter(function(c){return c.id!==id});
      S.wishes.forEach(function(x){x.cats=x.cats.filter(function(k){return k!==id});if(!x.cats.length)x.cats=['plain']});
      if(ui.cat===id)ui.cat=null;
      touch();closeSheet();render();toast('Категория удалена');break;
    case 'mon':ui.calM+=Number(id);if(ui.calM<0){ui.calM=11;ui.calY--}if(ui.calM>11){ui.calM=0;ui.calY++}ui.calSel=null;render();break;
    case 'day':ui.calSel=ui.calSel===id?null:id;render();break;
    case 'ev-new':eventSheet();break;
    case 'ev-save':
      var tt=$('#e-title').value.trim(),dd=$('#e-date').value;
      if(!tt||!dd){$('#e-err').hidden=false;break}
      var rb=$('#e-rem .on');
      S.events.push({id:uid(),title:tt,date:dd,type:$('#e-type').value,remind:rb?rb.dataset.v:'week',yearly:$('#e-yearly').value==='1'});
      var nd=parse(dd);ui.calY=nd.getFullYear();ui.calM=nd.getMonth();ui.calSel=null;
      touch();closeSheet();render();toast('Событие добавлено');break;
    case 'ev-del':
      S.events=S.events.filter(function(e){return e.id!==id});
      S.wishes.forEach(function(x){if(x.eventId===id)x.eventId=''});
      touch();render();toast('Событие удалено');break;
    case 'remind':{var e2=evOf(id);e2.remind=v;touch();render();toast(v==='none'?'Напоминание выключено':'Напомним '+REM[v].toLowerCase()+' до события')}break;
    case 'attach-open':attachSheet(id);break;
    case 'attach':{var w2=wishOf(id);w2.eventId=t.dataset.ev;var e3=evOf(t.dataset.ev);if(e3&&!w2.date)w2.date=e3.date;touch();closeSheet();render();toast('Добавлено в событие')}break;
    case 'theme':S.settings.theme=v;save();applyTheme();render();break;
    case 'export-json':exportJson();break;
    case 'import-json':{var inp=$('#import-file');if(inp)inp.click()}break;
    case 'import-yes':doImport();break;
    case 'install':if(deferredPrompt){deferredPrompt.prompt();deferredPrompt=null;render()}break;
    case 'copy-list':if(!S.wishes.some(function(x){return !isArch(x)})){toast('Список пока пуст')}else{copyText(listText())}break;
    case 'share-list':if(navigator.share){navigator.share({title:'Мой список желаний',text:listText()}).catch(function(){})}break;
    case 'export-open':$('#drawer').innerHTML='';exportSheet();break;
    case 'reset':
      if(!ui.confirmReset){ui.confirmReset=true;render();break}
      S=seed();rollEvents();ui.confirmReset=false;ui.cat=null;ui.q='';ui.detail=null;ui.screen='home';ui.searchOpen=false;ui.calSel=null;
      save();applyTheme();closeSheet();$('#drawer').innerHTML='';render();toast('Данные удалены');break;
    case 'reset-no':ui.confirmReset=false;render();break;
  }
});
document.addEventListener('input',function(ev){
  var t=ev.target;
  if(t.id==='q'){ui.q=t.value;refreshList();var b=$('.top .ib:last-child');if(b)b.classList.toggle('dot',!!ui.q)}
  if(t.id==='f-name'&&t.value.trim()){var er=$('#f-err');if(er)er.hidden=true}
  if(t.id==='f-link'&&/\s/.test(t.value.trim())){
    var sh=splitShared(t.value);
    if(sh){t.value=sh.url;var nm=$('#f-name');if(nm&&sh.name&&!nm.value.trim()){nm.value=sh.name;toast('Название взято из текста со ссылкой')}}
  }
});
document.addEventListener('change',function(ev){
  var t=ev.target;
  if(t.id==='sort'){ui.sort=t.value;refreshList()}
  if(t.id==='import-file'&&t.files&&t.files[0]){readImport(t.files[0]);t.value=''}
  if(t.id==='f-price'){var pn=Number(String(t.value).replace(/\D/g,''));if(pn)t.value=roundPrice(pn)}
  if((t.id==='f-photo'||t.id==='d-photo')&&t.files&&t.files[0]){setPhoto(t.id==='d-photo',t.files[0])}
});
/* photo from clipboard, paste event or drag and drop */
function setPhoto(isDone,blob,after){
  if(!blob||!/^image\//.test(blob.type||'image/'))return toast('Это не картинка');
  resizePhoto(blob,isDone?900:480,function(url){
    if(isDone){tmpDonePhoto=url}else{tmpPhoto=url}
    var pv=$(isDone?'#d-pv':'#f-pv');if(pv)pv.innerHTML='<img alt="" src="'+url+'">';
    if(after)after();else toast('Фото добавлено');
  });
}
/* цену округляем до сотен: 1199 -> 1200, так проще читать; мелочь меньше 100 не трогаем */
function roundPrice(n){n=Number(n)||0;return n>=100?Math.round(n/100)*100:n}
var SHOP_RE=/^https?:\/\/([\w-]+\.)*(kaspi\.kz|wildberries\.[a-z]+|wb\.ru)\//i;
/* из приложения магазина ссылка приходит вместе с названием: «Кружка ...\nhttps://...». Разделяем их. */
function splitShared(txt){
  var m=String(txt).match(/https?:\/\/\S+/);if(!m)return null;
  var name=String(txt).replace(m[0],' ').replace(/\s+/g,' ').trim().slice(0,120);
  return {url:m[0].replace(/[.,;)]+$/,''),name:name};
}
function fillFromLink(){
  var inp=$('#f-link'),btn=$('#f-fill');if(!inp||!btn)return;
  var u=inp.value.trim();
  if(!SHOP_RE.test(u)){toast('Пока работает со ссылками Kaspi.kz и Wildberries');return}
  btn.disabled=true;btn.textContent='Ищу…';
  var got=[];
  fetch(LINK_API+'?u='+encodeURIComponent(u)).then(function(r){return r.json().then(function(j){if(!r.ok||j.error)throw 0;return j})}).then(function(d){
    if(d.url)inp.value=d.url;
    var n=$('#f-name');if(n&&d.title&&!n.value.trim()){n.value=d.title;got.push('название')}
    var pr=$('#f-price');if(pr&&d.price&&!Number(String(pr.value).replace(/\D/g,''))){pr.value=roundPrice(d.price);got.push('цену')}
    if(d.image&&!tmpPhoto){
      return fetch(LINK_API+'?img='+encodeURIComponent(d.image)).then(function(r){return r.ok?r.blob():null}).then(function(b){
        if(!b)return;return new Promise(function(res){setPhoto(false,b,function(){got.push('фото');res()})});
      }).catch(function(){});
    }
  }).then(function(){
    toast(got.length?'Заполнено: '+got.join(', '):'Ничего нового не нашлось');
  }).catch(function(){toast('Не получилось прочитать ссылку. Заполните вручную')}).then(function(){
    var b=$('#f-fill');if(b){b.disabled=false;b.innerHTML=svg('link')+' Заполнить по ссылке'}
  });
}
function photoField(){return $('#d-photo')?'d':($('#f-photo')?'f':'')}
function imageOf(dt){
  if(!dt)return null;var f=dt.files&&dt.files[0];
  if(f&&/^image\//.test(f.type))return f;
  var it=dt.items||[];for(var i=0;i<it.length;i++){if(it[i].kind==='file'&&/^image\//.test(it[i].type))return it[i].getAsFile()}
  return null;
}
function pasteFromClipboard(isDone){
  if(!navigator.clipboard||!navigator.clipboard.read){toast('Этот браузер не умеет вставлять картинки кнопкой. Нажмите Ctrl+V');return}
  navigator.clipboard.read().then(function(items){
    for(var i=0;i<items.length;i++){
      var ty=items[i].types.filter(function(x){return /^image\//.test(x)})[0];
      if(ty)return items[i].getType(ty).then(function(b){setPhoto(isDone,b)});
    }
    toast('В буфере нет картинки. Сначала скопируйте её');
  }).catch(function(e){toast(e&&e.name==='NotAllowedError'?'Нет доступа к буферу: разрешите вставку в браузере':'Не удалось вставить картинку')});
}
document.addEventListener('paste',function(ev){
  var k=photoField();if(!k)return;
  var f=imageOf(ev.clipboardData);if(!f)return;
  ev.preventDefault();setPhoto(k==='d',f);
});
document.addEventListener('dragover',function(ev){if(photoField()&&ev.dataTransfer&&Array.prototype.indexOf.call(ev.dataTransfer.types||[],'Files')>-1)ev.preventDefault()});
document.addEventListener('drop',function(ev){
  var k=photoField();if(!k)return;
  var f=imageOf(ev.dataTransfer);if(!f)return;
  ev.preventDefault();setPhoto(k==='d',f);
});
document.addEventListener('keydown',function(ev){
  if(ev.key==='Escape'){if($('#sheet').innerHTML)closeSheet();else if($('#drawer').innerHTML)$('#drawer').innerHTML='';else if(ui.detail){stopDel();ui.detail=null;ui.confirmDel=false;render()}}
});

/* data copy, text export */
function exportJson(){
  var blob=new Blob([JSON.stringify({app:'wishaim',version:1,data:S},null,2)],{type:'application/json'});
  var a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='wishaim-'+iso(TODAY)+'.json';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href)},1500);
  toast('Копия сохранена в загрузки');
}
var pendingImport=null;
function readImport(file){
  var fr=new FileReader();
  fr.onload=function(){
    try{
      var o=JSON.parse(fr.result),d=o&&o.data?o.data:o;
      if(!d||!Array.isArray(d.cats)||!Array.isArray(d.wishes)||!Array.isArray(d.events))throw 0;
      d.cats.forEach(function(c){if(typeof c.id!=='string'||typeof c.name!=='string')throw 0;c.color=COLORS.indexOf(c.color)>-1?c.color:'lilac';c.icon=IC[c.icon]?c.icon:'tag'});
      d.wishes.forEach(function(w){
        if(typeof w.name!=='string'||!Array.isArray(w.cats))throw 0;
        w.id=w.id||uid();w.t=Number(w.t)||0;w.price=Number(w.price)||0;w.prio=PRIO[w.prio]?w.prio:'mid';w.status=STAT[w.status]?w.status:'want';w.pinned=!!w.pinned&&w.status!=='bought'&&w.status!=='gifted';
        w.notes=w.notes||'';w.link=w.link||'';w.date=w.date||'';w.eventId=w.eventId||'';w.photo=w.photo||'';
        w.doneDate=/^\d{4}-\d{2}-\d{2}$/.test(w.doneDate||'')?w.doneDate:'';w.doneNote=w.doneNote||'';w.donePhoto=w.donePhoto||'';
      });
      d.events.forEach(function(e){if(typeof e.id!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(e.date||''))throw 0;e.title=e.title||'Событие';e.type=e.type==='birthday'?'birthday':'holiday';e.remind=REM[e.remind]?e.remind:'none'});
      d.settings=d.settings&&typeof d.settings==='object'?d.settings:{theme:'auto'};
      pendingImport=d;
      openSheet('<h2>Заменить данные?</h2><p style="margin:0">В копии '+d.wishes.length+' '+plural(d.wishes.length,['желание','желания','желаний'])+' и '+d.cats.length+' '+plural(d.cats.length,['категория','категории','категорий'])+'. Данные на этом устройстве будут заменены.</p>'+
        '<div class="actions"><button class="btn" data-a="close">Отмена</button><button class="btn primary" data-a="import-yes">Заменить</button></div>');
    }catch(e){toast('Это не копия Wish&Aim')}
  };
  fr.onerror=function(){toast('Не удалось прочитать файл')};
  fr.readAsText(file);
}
function doImport(){
  if(!pendingImport)return;
  S=pendingImport;pendingImport=null;
  if(!S.settings.theme)S.settings.theme='auto';
  rollEvents();ui.cat=null;ui.detail=null;ui.q='';
  touch();closeSheet();render();toast('Данные загружены');
}
function listText(){
  var out=['Мой список желаний · '+fmtDate(iso(TODAY)),''];
  S.cats.forEach(function(c){
    var l=S.wishes.filter(function(w){return w.cats.indexOf(c.id)>-1&&!isArch(w)});
    if(!l.length)return;
    out.push(c.name);
    l.forEach(function(w){out.push('• '+w.name+(w.price?' — '+fmtPrice(w.price):''))});
    out.push('');
  });
  return out.join('\n').trim();
}
function copyText(txt){
  function fb(){
    var ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';
    document.body.appendChild(ta);ta.select();
    var ok=false;try{ok=document.execCommand('copy')}catch(e){}
    ta.remove();toast(ok?'Список скопирован':'Не удалось скопировать');
  }
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){toast('Список скопирован')},fb)}else{fb()}
}

/* install prompt, offline cache, persistent storage */
var deferredPrompt=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferredPrompt=e;if(ui.screen==='profile')render()});
window.addEventListener('appinstalled',function(){deferredPrompt=null;if(ui.screen==='profile')render()});
if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}
if(navigator.storage&&navigator.storage.persist){navigator.storage.persist().catch(function(){})}

window.WishApp={
  get:function(){return S},
  commit:function(){save();render()},
  refreshProfile:function(){if(ui.screen==='profile'&&!$('#sheet').innerHTML)render()},
  sheet:function(h){openSheet(h)},closeSheet:closeSheet,toast:toast,svg:svg,
  iconOk:function(n){return !!IC[n]},
  resetLocal:function(){S=seed();rollEvents();ui.cat=null;ui.detail=null;ui.q='';save()}
};
applyTheme();
render();
})();