'use strict'
const $ = sel => document.querySelector(sel)
const all = sel => [...document.querySelectorAll(sel)]
const svg = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
all('a[href^="https:"]').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'})
all('[data-angle]').forEach(b=>b.onclick=()=>{
  all('[data-angle]').forEach(a=>a.setAttribute('aria-pressed',a===b))
  all('[data-view]').forEach(p=>p.querySelector('img').src='assets/'+b.dataset.angle+'-'+p.dataset.view+'.webp'+(p.dataset.view==='after'?'?v=green1':''))
})
all('[data-view]').forEach(b=>b.onclick=()=>{
  const img=b.querySelector('img')
  $('#light img').src=$('#light a').href=img.src
  $('#light img').alt=img.alt
  $('#light').showModal()
})
all('dialog').forEach(d=>d.addEventListener('click',ev=>{if(ev.target===d)d.close()}))
$('#load').onclick=()=>{
  const stage=$('.stage'),frame=document.createElement('iframe')
  frame.title='Модель ГАЗели с шестью ракурсами'
  frame.src='model.html?v=green1'
  $('#load').textContent='Загружаю 3D…'
  $('#load').disabled=true
  frame.onload=()=>{stage.classList.add('loaded')}
  stage.append(frame)
}
const groups=[...new Set(parts.map(p=>p.group))], main=parts.filter(p=>p.group===groups[0])
const descriptions=[
 'В расчёт входят только эти позиции. Решётка и планка учтены в бампере.',
 'Сначала проверьте состав сборок. Количество мелкого крепежа зависит от фактических точек крепления.',
 'Эти позиции приведены для сверки. Часть штатных деталей можно сохранить после осмотра.',
 'Варианты взамен основных деталей. Акционные цены STARTVOLT приведены для сравнения и требуют проверки.',
 'Для этих позиций пока нет проверенной пары «артикул и цена». Уточните комплект по образцу, схемам и фото донора.',
 'Не складывайте все разделы. Среди них есть взаимоисключающие варианты и детали для проверки.'
]
const names=['Основной набор','Крепления','На проверку','Альтернативы','По запросу','Все']
const fmt=n=>n==null?'—':(n/100).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})
const norm=v=>v.toLowerCase().replaceAll('ё','е').replaceAll('а','a').replaceAll('р','p').replaceAll('е','e').replace(/[^a-zа-я0-9]/g,'')
let group=0
const query=$('#query')
names.forEach((s,i)=>{
  const btn=document.createElement('button')
  btn.innerHTML=s+' <span>'+(i===5?parts.length:parts.filter(p=>p.group===groups[i]).length)+'</span>'
  btn.onclick=()=>{group=i;query.value='';render()}
  $('#filters').append(btn)
})
query.oninput=()=>{group=query.value.trim()?5:0;render()}
function row(p){
  const link=p.url?'<a href="'+p.url+'" target="_blank" rel="noopener noreferrer">'+p.seller+' '+svg('out')+'</a>':''
  return '<tr><td><strong>'+p.title+'</strong><p>'+p.note+'</p></td>'+
  '<td><code>'+(p.sku||'По образцу')+'</code>'+link+'</td>'+
  '<td data-label="Кол-во">'+(p.qty==null?'Уточнить':p.qty+' шт.')+'</td>'+
  '<td data-label="За шт., BYN">'+fmt(p.cents)+(p.rub?'<small>'+p.rub.toLocaleString('ru-RU')+' RUB</small>':p.cents?'<small>архив</small>':'')+'</td>'+
  '<td data-label="Сумма, BYN">'+(p.sum==null?'Уточнить':fmt(p.sum))+'</td></tr>'
}
function render(){
  const terms=query.value.trim().split(/\s+/).map(norm)
  const matches=parts.filter(p=>(group===5||groups[group]===p.group)&&terms.every(t=>norm([p.title,p.sku,p.seller,p.note].join(' ')).includes(t)))
  all('#filters button').forEach((b,i)=>b.setAttribute('aria-pressed',group===i))
  $('#explain').textContent=(query.value.trim()?'Найдено во всех разделах — '+matches.length+'. ':'')+descriptions[group]
  $('#catalog').innerHTML=matches.length?groups.map(name=>{
    const items=matches.filter(p=>p.group===name)
    return items.length?'<table><caption>'+name+'</caption><thead><tr><th>Деталь и условия подбора</th><th>Артикул и продавец</th><th>Кол-во</th><th>За шт., BYN</th><th>Сумма, BYN</th></tr></thead><tbody>'+items.map(row).join('')+'</tbody></table>':''
  }).join(''):'<p class="empty">Совпадений нет. Попробуйте часть артикула или выберите раздел выше.</p>'
}
render()
const quoteText=['Здравствуйте! Подбираю передок ГАЗель NN для установки на однорядную ГАЗель NEXT. Нужен расчёт в BYN с ценой по каждой позиции, производителем, сроком и доставкой по Беларуси.','',...main.map(p=>p.title+' · '+p.sku+' — '+p.qty+' шт.'),'','Прошу подтвердить исполнение крыльев под повторители в крыльях, состав бампера с решёткой, хромом, эмблемой и вставками для противотуманных фар. Прошу исключить повторы по сборкам.','Пришлите, пожалуйста, фото маркировки и задних разъёмов обеих фар, наличие модулей и ответных колодок с проводами. Какие данные нужны, чтобы сверить подключение и корректор на NEXT?','Отдельно укажите стоимость петель, крючка капота, держателей крыльев, щитков, кронштейнов бампера, жгутов, опор фар и крепежа, если они не входят в сборки. Подтвердите условия возврата после примерки до окраски.'].join('\n')
$('#supplier textarea').value=quoteText
$('#quote').onclick=()=>{$('#supplier p').textContent='';$('#supplier').showModal()}
$('#copy').onclick=async()=>{
  const box=$('#supplier textarea')
  try{await navigator.clipboard.writeText(box.value);$('#supplier p').textContent='Текст скопирован.'}
  catch{box.focus();box.select();$('#supplier p').textContent='Текст выделен. Выберите «Скопировать» на устройстве.'}
}
