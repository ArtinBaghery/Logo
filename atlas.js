'use strict';
const byId = id => document.getElementById(id);
const t = AtlasLocale.pick;
const countries = {DE:['آلمان','Germany'],IT:['ایتالیا','Italy'],FR:['فرانسه','France'],US:['آمریکا','United States'],GB:['بریتانیا','United Kingdom'],JP:['ژاپن','Japan'],SE:['سوئد','Sweden'],KR:['کرهٔ جنوبی','South Korea'],CZ:['چک','Czechia']};
const entries = Object.entries(archive);
const count = n => n.toLocaleString(t('fa-IR','en-US'));
const safe = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalized = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[^\p{L}\p{N}]/gu,'');
const slides = [
 ['porsche','media/panamera.webp',['پورشه پانامرا در حرکت','A Porsche Panamera on the move'],['چرا نشان روی کاپوت پانامرا یک اسب دارد؟ برای دیدن اولین سپر پورشه باید به‌جای کاپوت، به دکمهٔ بوق یک 356 نگاه کنی.','Why is there a horse on a Panamera? To find the first Porsche crest, look beyond the bonnet and onto the horn button of a 356.']],
 ['mercedes','model-photos/mercedes-2.webp',['مرسدس SLS با درهای باز','A Mercedes SLS with its gullwing doors open'],['گاهی زیباترین قسمت یک ماشین از یک دردسر مهندسی می‌آید. قصهٔ درهایی را بخوان که مجبور شدند رو به آسمان باز شوند.','Sometimes a beautiful detail starts with an engineering headache. Meet the doors that had to open towards the sky.']],
 ['lotus',archive.lotus.photo,['لوتوس امیرا قرمز','A red Lotus Emira'],['برای تندتر شدن همیشه لازم نیست موتور بزرگ‌تری بسازی. کالین چپمن دنبال چیزهایی می‌گشت که می‌شد از ماشین حذف کرد.','Going faster needn’t mean fitting a bigger engine. Colin Chapman looked for things he could leave out of the car.']]
];
const picks=[['ferrari','اسب سیاه مودنا','The black horse of Modena'],['mclaren','چرا راننده وسط می‌نشیند؟','Why sit in the middle?'],['alpine','قهرمان کوچک کوهستان','The little mountain champion']];
const official={porsche:'https://investorrelations.porsche.com/en/about-porsche/heritage',skoda:'https://www.skoda-auto.com/world/logo-history',genesis:'https://newsroom.genesis.com/hyundai-motor-launches-new-global-luxury-brand-genesis/'};
const topics={bmwM:'BMW_M',rangeRover:'Range_Rover',fordmustang:'Ford_Mustang',alpine:'Automobiles_Alpine',lotus:'Lotus_Cars',ds:'DS_Automobiles',karma:'Karma_Automotive',genesis:'Genesis_Motor',mini:'Mini_(marque)',saab:'Saab_Automobile',fiat:'Fiat_Automobiles',rollsroyce:'Rolls-Royce_Motor_Cars',jaguar:'Jaguar_Cars',tesla:'Tesla,_Inc.',opel:'Opel',mitsubishi:'Mitsubishi_Motors',hyundai:'Hyundai_Motor_Company',dodge:'Dodge',ford:'Ford_Motor_Company'};
let slide=0, limit=12, brand=null, zoom=0;
const observer='IntersectionObserver' in window ? new IntersectionObserver(items=>{
 for(const item of items)if(item.isIntersecting){item.target.classList.add('arrived');observer.unobserve(item.target);}
},{threshold:.06}) : null;
function reveal(parent){for(const item of parent.querySelectorAll('.tile,.feature,.chapter,.portrait'))observer?.observe(item);}
function replay(node){node.classList.remove('swap');void node.offsetWidth;node.classList.add('swap');}
function hero(delta=0){
 slide=(slide+delta+slides.length)%slides.length;
 const [key,photo,alt,copy]=slides[slide];
 const im=byId('heroPhoto');im.src=photo;im.alt=t(...alt);
 byId('featureName').innerHTML=safe(archive[key].name)+'<span>.</span>';
 byId('featureText').textContent=t(...copy);
 byId('slideCount').textContent=String(slide+1).padStart(2,'0')+' / 03';
 if(delta){replay(im);replay(byId('featureText'));replay(byId('featureName'));}
}
function render(){
 const q=normalized(byId('query').value),country=byId('country').value;
 const list=entries.filter(([key,b])=>(!country||country===b.country)&&[b.name,b.fa,...b.models,...exhibits[key].cars.map(m=>m.name)].some(s=>normalized(s).includes(q)));
 byId('grid').innerHTML=list.slice(0,limit).map(([key,b],i)=>`<button class="tile" style="--delay:${(i%4)*35}ms" data-brand="${key}"><span class="tilepic"><img class="tilephoto" src="${b.thumb}" alt="" loading="lazy" decoding="async"></span><span class="tileinfo"><img class="badge" src="${b.logo}" alt="" loading="lazy"><span><strong lang="en">${safe(b.name)}</strong><small dir="auto">${t(...countries[b.country])}</small></span><span class="arrow" aria-hidden="true">↗</span></span></button>`).join('');
 byId('more').hidden=list.length<=limit;byId('reset').hidden=Boolean(list.length);
 byId('resultCount').textContent=list.length?t('نمایش '+count(Math.min(limit,list.length))+' از '+count(list.length)+' نشان','Showing '+Math.min(limit,list.length)+' of '+list.length+' badges'):t('برای این جست‌وجو نشانی پیدا نشد.','No badges match this search.');
 reveal(byId('grid'));
}
function renderDetail(key){
 const b=archive[key], x=exhibits[key];
 const source=official[key]||'https://en.wikipedia.org/wiki/'+encodeURIComponent(topics[key]||b.name.replaceAll(' ','_'));
 byId('detailBody').innerHTML=`<div class="cover"><img class="detail-photo" src="${b.photo}" alt="${safe(t(b.fa,b.name))}"><div class="cover-title"><img class="badge" src="${b.logo}" alt=""><div><small>${t(...countries[b.country])}</small><h2 id="detailName" dir="ltr" lang="en">${safe(b.name)}</h2></div></div></div><div class="bodycopy"><section class="chapter"><h3>${t('داستان خودروساز','The people and the cars')}</h3><p>${safe(t(...x.history))}</p></section><section class="chapter badgechapter"><h3>${t('پشت این نشان','Behind the badge')}</h3><p>${safe(t(b.story,x.logo))}</p></section><section class="gallery-section"><h3>${t('دو مدل از نزدیک','Two cars, up close')}</h3><div class="portraits">${x.cars.map((m,i)=>`<article class="portrait"><button class="photo-open" data-photo="${i}" aria-label="${safe(t('بزرگ‌نمایی ','Enlarge ')+m.name)}"><img src="${m.image}" alt="${safe(m.name)}" loading="lazy"><span aria-hidden="true">⤢</span></button><h4 dir="ltr" lang="en">${safe(m.name)}</h4><p>${safe(t(...m.copy))}</p><a href="${safe(m.page)}" target="_blank" rel="noopener">${t('دربارهٔ مدل','Model history')} ↗</a></article>`).join('')}</div></section><details class="catalog"><summary>${t('فهرست مدل‌های آرشیو','Archive model index')} <b>${count(b.models.length)}</b></summary><ul class="models" lang="en">${b.models.map(n=>`<li><b>${safe(n)}</b>${b.notes?.[n]?`<small dir="auto">${safe(t(specsFa[key+'|'+n]||b.notes[n],b.notes[n]))}</small>`:''}</li>`).join('')}</ul></details><div class="source-links"><a href="${source}" target="_blank" rel="noopener">${t('تاریخچهٔ برند','Brand history')} ↗</a><a href="credits.html#${key}">${t('عکاسان و منابع','Photo credits')} ↗</a></div></div>`;
 reveal(byId('detailBody'));
}
function openBrand(key){brand=key;renderDetail(key);byId('detail').showModal();byId('detail').scrollTop=0;byId('close').focus({preventScroll:true});}
function viewPhoto(i){
 zoom=i;
 const m=exhibits[brand].cars[i], im=byId('zoomImg');
 im.src=m.image;im.alt=m.name;byId('zoomTitle').textContent=m.name;byId('zoomCaption').textContent=t(...m.copy);
 byId('otherPhoto').textContent=t('دیدن مدل دیگر','View the other model')+' ↔';
 const d=byId('viewer');if(!d.open)d.showModal();replay(im);
}
function localize(){
 const country=byId('country'),before=country.value;
 country.replaceChildren(new Option(t('همهٔ کشورها','All countries'),''));
 for(const [code,pair] of Object.entries(countries))country.add(new Option(t(...pair),code));
 country.value=before;
 document.title='Badge Atlas — '+t('اطلس نشان‌های خودرو','An illustrated history of cars');
 document.querySelector('meta[name="description"]').content=t('تاریخچهٔ برندها، نشان‌ها و خودروهای معروف با عکس و داستان.','Discover the badges, people and iconic cars behind 55 automotive names.');
 document.querySelector('nav .wordmark').ariaLabel=t('رفتن به ابتدای صفحه','Back to the top');
 document.querySelector('.hero').ariaLabel=t('خودروی منتخب','Featured car');
 byId('query').placeholder=t('جست‌وجوی برند یا مدل…','Search a brand or model…');byId('query').ariaLabel=byId('query').placeholder;
 country.ariaLabel=t('فیلتر کشور','Filter by country');
 for (const id of ['close','exitViewer'])byId(id).ariaLabel=t('بستن','Close');
 byId('next').ariaLabel=t('منتخب بعدی','Next feature');byId('prev').ariaLabel=t('منتخب قبلی','Previous feature');
 byId('stats').textContent=t(count(entries.length)+' نشان · '+count(entries.length*2)+' پرترهٔ خودرو',entries.length+' badges · '+entries.length*2+' car portraits');
 byId('features').innerHTML=picks.map(([key,fa,en])=>`<button class="feature" data-brand="${key}"><img src="${archive[key].thumb}" alt=""><span class="caption"><span><small dir="auto">${t(fa,en)}</small><strong lang="en">${archive[key].name}</strong></span><span class="arrow">↗</span></span></button>`).join('');
 hero();render();reveal(byId('features'));
 if(byId('detail').open){const expanded=document.querySelector('.catalog')?.open;renderDetail(brand);document.querySelector('.catalog').open=expanded;}
}
document.addEventListener('atlas-language',localize);
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-brand],[data-photo]');
 if(target?.dataset.brand)openBrand(target.dataset.brand);
 else if(target?.hasAttribute('data-photo'))viewPhoto(Number(target.dataset.photo));
});
byId('prev').onclick=()=>hero(-1);byId('next').onclick=()=>hero(1);byId('readHero').onclick=()=>openBrand(slides[slide][0]);
byId('close').onclick=()=>byId('detail').close();byId('exitViewer').onclick=()=>byId('viewer').close();byId('otherPhoto').onclick=()=>viewPhoto(1-zoom);
for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();});
function filter(){limit=12;render();}
byId('query').oninput=filter;byId('country').onchange=filter;
byId('reset').onclick=()=>{byId('query').value='';byId('country').value='';filter();byId('query').focus();};
byId('more').onclick=()=>{let index=limit;limit+=12;render();byId('grid').children[index]?.focus({preventScroll:true});};
let queued=false;
function meter(){if(queued)return;queued=true;requestAnimationFrame(()=>{const max=document.documentElement.scrollHeight-innerHeight;document.querySelector('.scroll-meter i').style.transform='scaleX('+(max?scrollY/max:0)+')';queued=false;});}
addEventListener('scroll',meter,{passive:true});addEventListener('resize',meter);
localize();
