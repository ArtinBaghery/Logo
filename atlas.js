'use strict';
const get = id => document.getElementById(id);
const countries = {DE:'آلمان',IT:'ایتالیا',FR:'فرانسه',US:'آمریکا',GB:'بریتانیا',JP:'ژاپن',SE:'سوئد',KR:'کرهٔ جنوبی',CZ:'چک'};
const entries = Object.entries(archive);
const count = n => n.toLocaleString('fa-IR');
const escape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[^\p{L}\p{N}]/gu,'');
const slides = [
 ['porsche','media/panamera.webp','پورشه پانامرا مشکی در حرکت روی بزرگراه','از اسبِ اشتوتگارت تا نشان روی کاپوت پانامرا؛ داستان سپری که اولین بار روی بوق یک 356 نشست.'],
 ['lamborghini',archive.lamborghini.photo,'لامبورگینی با درهای باز زیر نور نارنجی','یک گاوِ آمادهٔ حمله روی سپر؛ از علاقهٔ فروچو لامبورگینی تا نام‌هایی که از میدان گاوبازی به جاده رسیدند.'],
 ['lotus',archive.lotus.photo,'لوتوس امیرا قرمز','چهار حرف کوچک بالای نام لوتوس جا گرفته‌اند. رد آن‌ها به مهندسی می‌رسد که سبکی را اصل طراحی خودروهایش می‌دانست.']
];
let active = 0;
function setSlide(delta){
 active=(active+delta+slides.length)%slides.length;
 const [key,photo,alt,copy]=slides[active];
 const image=get('heroPhoto');
 image.src=photo; image.alt=alt;
 image.classList.remove('swap'); void image.offsetWidth; image.classList.add('swap');
 get('featureName').innerHTML=escape(archive[key].name)+'<span>.</span>';
 get('featureText').textContent=copy;
 get('slideCount').textContent=String(active+1).padStart(2,'0')+' / 03';
}
get('next').onclick=()=>setSlide(1);
get('prev').onclick=()=>setSlide(-1);
get('readHero').onclick=()=>openBrand(slides[active][0]);
for(const [key,title] of [['ferrari','اسب سیاه مودنا'],['mclaren','از کیوی تا پیست'],['alpine','برلینتِ کوهستان']]){
 const b=archive[key];
 get('features').insertAdjacentHTML('beforeend',`<button class="feature" data-brand="${key}"><img src="${b.thumb}" alt=""><span class="caption"><span><small lang="fa">${title}</small><strong lang="en">${b.name}</strong></span><span class="arrow" aria-hidden="true">↗</span></span></button>`);
}
Object.entries(countries).forEach(([key,name])=>get('country').add(new Option(name,key)));
get('stats').textContent=count(entries.length)+' نشان · '+count(entries.reduce((n,[,b])=>n+b.models.length,0))+' مدل';
let limit=12;
function render(){
 const q=normalize(get('query').value);
 const list=entries.filter(([,b])=>(!get('country').value||b.country===get('country').value)&&[b.name,b.fa,...b.models].some(v=>normalize(v).includes(q)));
 get('grid').innerHTML=list.slice(0,limit).map(([key,b])=>`<button class="tile" data-brand="${key}"><span class="tilepic"><img class="tilephoto" src="${b.thumb}" alt="" loading="lazy" decoding="async"></span><span class="tileinfo"><img class="badge" src="${b.logo}" alt="" loading="lazy"><span><strong lang="en">${escape(b.name)}</strong><small dir="rtl">${countries[b.country]} · ${count(b.models.length)} مدل</small></span><span class="arrow" aria-hidden="true">↗</span></span></button>`).join('');
 get('more').hidden=list.length<=limit;
 get('reset').hidden=!!list.length;
 get('resultCount').textContent=list.length?'نمایش '+count(Math.min(limit,list.length))+' از '+count(list.length)+' نشان':'برای این جست‌وجو نشانی پیدا نشد.';
}
function apply(){limit=12;render()}
get('query').oninput=apply;get('country').onchange=apply;
get('reset').onclick=()=>{get('query').value='';get('country').value='';apply();get('query').focus()};
get('more').onclick=()=>{const previous=limit;limit+=12;render();get('grid').children[previous]?.focus({preventScroll:true})};
const official={porsche:'https://investorrelations.porsche.com/en/about-porsche/heritage',skoda:'https://www.skoda-auto.com/world/logo-history'};
const topics={bmwM:'BMW_M',rangeRover:'Range_Rover',fordmustang:'Ford_Mustang',alpine:'Automobiles_Alpine',lotus:'Lotus_Cars',ds:'DS_Automobiles',karma:'Karma_Automotive',genesis:'Genesis_Motor',mini:'Mini_(marque)',saab:'Saab_Automobile',fiat:'Fiat_Automobiles',infiniti:'Infiniti',rollsroyce:'Rolls-Royce_Motor_Cars'};
function openBrand(key){
 const b=archive[key], d=get('detail');
 if(!b)return;
 get('detailBody').innerHTML=`<img class="detail-photo" src="${b.photo}" alt="خودروی ${escape(b.fa)}"><div class="bodycopy"><div class="detailheading"><img class="badge" src="${b.logo}" alt="نشان ${escape(b.fa)}"><div><small>${countries[b.country]} · ${escape(b.fa)}</small><h2 id="detailName" dir="ltr" lang="en">${escape(b.name)}</h2></div></div><h3>داستان نشان</h3><p>${escape(b.story)}</p><h3>مدل‌های شاخص</h3><ul class="models" lang="en">${b.models.map(n=>`<li><b>${escape(n)}</b>${b.notes?.[n]?`<small>${escape(b.notes[n])}</small>`:''}</li>`).join('')}</ul><a href="${official[key]||'https://en.wikipedia.org/wiki/'+encodeURIComponent(topics[key]||b.name.replaceAll(' ','_'))}" target="_blank" rel="noopener">مطالعهٔ بیشتر دربارهٔ ${escape(b.fa)} ↗</a></div>`;
 d.showModal();d.scrollTop=0;get('close').focus({preventScroll:true});
}
document.addEventListener('click',e=>{const button=e.target.closest('[data-brand]');if(button)openBrand(button.dataset.brand)});
get('close').onclick=()=>get('detail').close();
get('detail').onclick=e=>{if(e.target===get('detail')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}};
render();
