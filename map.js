/* صفحة خريطة الفروع. البيانات في stations.js */
(() => {
  const REGIONS = [['الوسطى','Central'],['الغربية','Western'],['الشرقية','Eastern'],['القصيم','Qassim'],['الجنوبية','Southern'],['الشمالية','Northern']];
  const CITY_EN = {'الرياض':'Riyadh','بريدة':'Buraydah','مكة المكرمة':'Makkah','الدمام':'Dammam','جدة':'Jeddah','عسير':'Asir','جازان':'Jazan','حفر الباطن':'Hafar Al-Batin','الطائف':'Taif','المدينة المنورة':'Madinah','تبوك':'Tabuk','الخرج':'Al-Kharj','الهفوف':'Hofuf','الرس':'Ar Rass','حائل':'Hail','صامطة':'Samtah','الخبر':'Khobar','بيشة':'Bisha','صبيا':'Sabya','عنيزة':'Unaizah','الأحساء':'Al-Ahsa','رفحاء':'Rafha','محايل عسير':'Muhayil Asir','أبوعريش':'Abu Arish','عيون الجواء':'Uyun Al-Jiwa','الجبيل':'Jubail','حالة عمار':'Halat Ammar','رياض الخبراء':'Riyadh Al-Khabra','الليث':'Al-Lith','سيهات':'Saihat','سلوى':'Salwa','البجادية':'Al-Bijadyah','الخاصرة':'Al-Khasirah','الزلفي':'Zulfi','النعيرية':'Nairyah','الشملي':'Ash Shamli','البدائع':'Al-Badai','العارضة':'Al-Aridhah','نجران':'Najran','خميس مشيط':'Khamis Mushait','عقلة الصقور':'Uqlat As-Suqur','الأفلاج':'Al-Aflaj','حريملاء':'Huraymila','المذنب':'Al-Mithnab','البكيرية':'Al-Bukayriyah','حوطة بني تميم':'Hotat Bani Tamim','المزاحمية':'Al-Muzahimiyah','عفيف':'Afif','ملهم':'Malham','القويعية':'Al-Quwayiyah','الدوادمي':'Dawadmi','القوز':'Al-Qawz','الدرب':'Ad-Darb','الجموم':'Al-Jumum','شرورة':'Sharurah','روضة سدير':'Rawdat Sudair','أحد رفيدة':'Ahad Rafidah','تثليث':'Tathlith','وادي الدواسر':'Wadi Ad-Dawasir','ينبع':'Yanbu','خيبر':'Khaybar','عرعر':'Arar','القرية العليا':'Qaryat Al-Ulya','عنك':'Anak','صفوى':'Safwa','حرض':'Haradh','خريص':'Khurais','الخفجي':'Khafji','أبها':'Abha','العويقليه':'Al-Uwayqilah','القريات':'Al-Qurayyat','القطيف':'Qatif','المبرز':'Al-Mubarraz','الواديين':'Al-Wadiyain','بارق':'Bariq','رابغ':'Rabigh','رأس تنورة':'Ras Tanura','سراة عبيدة':'Sarat Abidah','صعبر':'Suabar','طريف':'Turaif','ظلم':'Dhalm','وادي الفرع':'Wadi Al-Fara','القليبة':'Al-Qalibah','سعد':'Saad','ضمد':'Damad','وادي بن هشبل':'Wadi Bin Hashbal','تبراك':'Tebrak','الحوميات':'Al-Humayat','الظبية':'Adh Dhabyah','البطحاء':'Al-Batha','عطيف':'Utayf'};
  const TXT = {
    ar:{all:'كل المناطق',filter:'المنطقة',go:'الاتجاهات',fail:'تعذّر عرض الخريطة. حدّث الصفحة أو جرّب متصفحًا آخر.',zin:'تكبير',zout:'تصغير',close:'إغلاق',reg:'المنطقة ',map:'خريطة محطات ساسكو وفروع نخلة',brand:'نوع الموقع',b:['ساسكو','ساسكو إكسبريس','نخلة']},
    en:{all:'All',filter:'Region',go:'Directions',fail:'The map could not be shown. Refresh the page or try another browser.',zin:'Zoom in',zout:'Zoom out',close:'Close',reg:'',map:'Map of SASCO stations and Palm branches',brand:'Location type',b:['SASCO','SASCO Xpress','Palm']}
  };
  // حدود تقريبية حول المملكة، لإظهار أسماء المدن داخلها فقط
  const AREA = {type:'Polygon',coordinates:[[[34.45,28],[34.85,29.42],[36.1,29.35],[37.4,30.1],[37.9,30.6],[37.1,31.55],[39.1,32.15],[42,31.2],[44.7,29.3],[46.4,29.15],[47.6,28.6],[48.6,28.55],[50.35,26.9],[50.32,25.7],[50.75,24.9],[51.3,24.25],[52.5,23],[55.2,22.7],[55.1,20],[52,18.95],[48.9,18.2],[47.4,17.05],[45.2,17.35],[43.35,17.25],[43.1,16.55],[42.7,16.3],[41.4,16.6],[38.7,20.5],[36.9,24.5],[34.45,28]]]};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // العلامة: 0 = ساسكو، 1 = ساسكو إكسبريس (محطات نفط)، 2 = نخلة (العنصر الأخير اسمها بالإنجليزي)
  const KEYS = ['sasco','express','palm'];
  const ALL = [...STATIONS.sasco.map(s => [...s,0]), ...STATIONS.express.map(s => [...s,1]), ...STATIONS.palm.map(s => [...s.slice(0,7),2,s[7]])];
  let region = -1, rtlSet = false, brands = [true,true,true];
  const shown = s => (region < 0 || s[2] === region) && brands[s[7]];
  // فرع نخلة داخل المحطة (أقل من 250 م): الدبوسان يميلان عن بعض عشان ما يغطي واحد الثاني
  const PAIR = new Map();
  ALL.filter(s => s[7] === 2).forEach(p => {
    let best = null, d = .0625;
    for(const s of ALL){ if(s[7] === 2) break; const x = (s[0] - p[0]) * 101, y = (s[1] - p[1]) * 111, q = x*x + y*y; if(q < d){ d = q; best = s; } }
    if(best){ PAIR.set(p, best); PAIR.set(best, p); }
  });
  const pin = s => ['s1','x1','p1'][s[7]] + (PAIR.has(s) && shown(PAIR.get(s)) ? 't' : '');

  // خريطة مصغّرة من نقاط الفروع لكل منطقة
  const PX = x => (x - 34.2) * 2.85, PY = y => (32.6 - y) * 3.15;
  function mini(r){
    const o = KSA_OUTLINE.map((p,i) => (i ? 'L' : 'M') + PX(p[0]).toFixed(1) + ' ' + PY(p[1]).toFixed(1)).join('') + 'Z';
    const dots = on => ALL.filter(s => (r < 0 || s[2] === r) === on).map(s => `M${PX(s[0]).toFixed(1)} ${PY(s[1]).toFixed(1)}h0`).join('');
    return `<svg viewBox="0 0 63 53" aria-hidden="true"><path class="o" d="${o}"/><path class="d" d="${dots(false)}"/><path class="d on" d="${dots(true)}"/></svg>`;
  }

  const loadImg = src => new Promise((ok,no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const R = 4; // دقة رسم الدبابيس
  function badge(g, x, y){ g.beginPath(); g.roundRect(x - 13, y - 8.5, 26, 17, 8.5); g.fillStyle = '#07527a'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#fff'; g.stroke(); }
  // دبوس أبيض وفيه الشعار الملوّن (ساسكو ونخلة). tilt يميّل الدبوس حول رأسه ويبقى الشعار مستقيمًا
  function pinRound(logo, w, many, color, size, tilt = 0){
    const pad = 12, h = w * 1.24, r = w / 2, a = .62, half = (tilt ? w * 1.24 : r) + pad, c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = half * 2 * R; c.height = (h + pad * 2) * R; g.scale(R,R); g.translate(half, h + pad); g.rotate(tilt); g.translate(-r, -h);
    g.beginPath(); g.arc(r, r, r, Math.PI - a, a, false); g.quadraticCurveTo(r + r * .42, h * .84, r, h); g.quadraticCurveTo(r - r * .42, h * .84, r - r * Math.cos(a), r + r * Math.sin(a)); g.closePath();
    g.shadowColor = 'rgba(0,10,25,.55)'; g.shadowBlur = 4 * R; g.shadowOffsetY = 1.5 * R; g.fillStyle = '#fff'; g.fill();
    g.shadowColor = 'transparent'; g.lineWidth = 1.6; g.strokeStyle = color; g.stroke();
    g.translate(r, r); g.rotate(-tilt);
    const lw = w * size, lh = lw * logo.height / logo.width; g.imageSmoothingQuality = 'high'; g.drawImage(logo, -lw / 2, -lh / 2, lw, lh);
    if(many) badge(g, r - 3, 2 - r);
    return g.getImageData(0,0,c.width,c.height);
  }
  // لوحة وفيها شعار أو شعاران. side يخلي اللوحة كلها يسار الموقع
  function pinPlate(logos, w, bh, many, fill, line, side){
    const pad = 12, h = bh + 9, half = (side ? w : w / 2) + pad, c = document.createElement('canvas'), g = c.getContext('2d'), q = 8, tip = side ? w - 4 : w / 2;
    c.width = half * 2 * R; c.height = (h + pad * 2) * R; g.scale(R,R); g.translate(half - tip, pad);
    const l = side ? w - 22 : tip - 7, k = side ? w - q : tip + 7;
    g.beginPath(); g.moveTo(q,0); g.arcTo(w,0,w,bh,q); g.arcTo(w,bh,0,bh,q); g.lineTo(k,bh); g.lineTo(tip,h); g.lineTo(l,bh); g.arcTo(0,bh,0,0,q); g.arcTo(0,0,w,0,q); g.closePath();
    g.shadowColor = 'rgba(0,10,25,.55)'; g.shadowBlur = 4 * R; g.shadowOffsetY = 1.5 * R; g.fillStyle = fill; g.fill();
    g.shadowColor = 'transparent'; g.lineWidth = 1.4; g.strokeStyle = line; g.stroke(); g.imageSmoothingQuality = 'high';
    const cell = w / logos.length;
    logos.forEach(([img,lw],i) => { const lh = lw * img.height / img.width; g.drawImage(img, cell * (i + .5) - lw / 2, (bh - lh) / 2, lw, lh); });
    if(many) badge(g, w - 3, 0);
    return g.getImageData(0,0,c.width,c.height);
  }
  function style(lang){
    const name = ['coalesce',['get','name:' + lang],['get','name']];
    const src = {source:'m'}, road = (id, cls, color, w, minzoom) => ({id, type:'line', ...src, 'source-layer':'transportation', minzoom, filter:['in',['get','class'],['literal',cls]], layout:{'line-cap':'round','line-join':'round'}, paint:{'line-color':color,'line-width':['interpolate',['exponential',1.4],['zoom'],...w]}});
    const place = (id, cls, size, minzoom, maxzoom, color) => ({id, type:'symbol', ...src, 'source-layer':'place', minzoom, maxzoom, filter:['all',['in',['get','class'],['literal',cls]],['within',AREA]],
      layout:{'text-field':name,'text-font':['Noto Sans Regular'],'text-size':size,'text-max-width':7,'text-padding':4,'text-anchor':'top','text-offset':[0,.35],'symbol-sort-key':['coalesce',['get','rank'],20]}, paint:{'text-color':color,'text-halo-color':'#0a2740','text-halo-width':1.4}});
    return {version:8, glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
      sources:{m:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},
      layers:[
        {id:'bg',type:'background',paint:{'background-color':'#103954'}},
        {id:'urban',type:'fill',...src,'source-layer':'landuse',minzoom:6,filter:['==',['get','class'],'residential'],paint:{'fill-color':'#1a4a68','fill-opacity':.7}},
        {id:'green',type:'fill',...src,'source-layer':'park',minzoom:9,paint:{'fill-color':'#11514f','fill-opacity':.45}},
        {id:'water',type:'fill',...src,'source-layer':'water',paint:{'fill-color':'#061c31'}},
        road('r-minor',['minor','service','tertiary'],'#27597a',[11,.4,14,2,18,12],11),
        road('r-mid',['primary','secondary'],'#2f6787',[7,.4,12,1.8,18,16],7),
        road('r-main',['motorway','trunk'],'#3f86a5',[4,.5,8,1.3,12,3,18,20],4),
        {id:'border',type:'line',...src,'source-layer':'boundary',filter:['all',['==',['get','admin_level'],2],['!=',['get','maritime'],1]],layout:{'line-join':'round'},paint:{'line-color':'#6fe3dc','line-opacity':.5,'line-width':['interpolate',['linear'],['zoom'],4,.8,8,1.8]}},
        {id:'r-name',type:'symbol',...src,'source-layer':'transportation_name',minzoom:12,layout:{'symbol-placement':'line','text-field':name,'text-font':['Noto Sans Regular'],'text-size':11,'text-padding':12},paint:{'text-color':'#a9cadb','text-halo-color':'#0a2740','text-halo-width':1.2}},
        place('p-small',['suburb','village','neighbourhood'],11,11,24,'#a9cadb'),
        place('p-town',['town'],11.5,7.5,24,'#bcd8e5'),
        place('p-city',['city'],['interpolate',['linear'],['zoom'],4,11,9,15],3,24,'#e6f3f8')
      ]};
  }

  const geo = () => ({type:'FeatureCollection',features:ALL.map((s,i) => [s,i]).filter(([s]) => shown(s)).map(([s,i]) => ({type:'Feature',properties:{i,b:s[7],k:pin(s)},geometry:{type:'Point',coordinates:[s[0],s[1]]}}))});
  function bounds(){
    const a = ALL.filter(shown), x = a.map(s => s[0]), y = a.map(s => s[1]);
    return [[Math.min(...x),Math.min(...y)],[Math.max(...x),Math.max(...y)]];
  }

  // ترسم الصفحة داخل العنصر وترجع دالة الإغلاق
  window.mountStationsMap = function(root, lang){
    const t = TXT[lang], reg = i => REGIONS[i][lang === 'ar' ? 0 : 1];
    root.innerHTML = `<div class="regs" role="group" aria-label="${t.filter}">${[-1,0,1,2,3,4,5].map(i => `<button type="button" class="reg" data-r="${i}" aria-pressed="${i === region}">${mini(i)}<span>${i < 0 ? t.all : reg(i)}</span></button>`).join('')}</div><div class="mapbox"><div class="smap" aria-label="${t.map}"></div><div class="brands" role="group" aria-label="${t.brand}">${KEYS.map((k,i) => `<button type="button" class="brand b${i}" data-b="${i}" aria-pressed="${brands[i]}" title="${t.b[i]}"><img src="${PIN_LOGOS[k]}" alt="${t.b[i]}"></button>`).join('')}</div></div>`;
    const box = root.querySelector('.smap');
    let map = null, pop = null, dead = false;
    const fail = () => { box.innerHTML = `<div class="fempty">${t.fail}</div>`; };
    const pad = () => { const n = box.clientWidth < 600; return {top:n ? 108 : 84, bottom:n ? 26 : 34, left:n ? 38 : 64, right:n ? 38 : 64}; };

    function card(i){
      const s = ALL[i], city = lang === 'ar' ? s[4] : CITY_EN[s[4]] || s[4], name = lang === 'en' && s[8] || s[3];
      const sub = lang === 'ar' && s[5] && s[5] !== s[4] ? `${city}، ${s[5]}` : city;
      if(pop) pop.remove();
      pop = new maplibregl.Popup({offset:{bottom:[0,-46],top:[0,6],left:[18,-22],right:[-18,-22],'bottom-left':[0,-46],'bottom-right':[0,-46],'top-left':[0,6],'top-right':[0,6]},maxWidth:'270px',className:'spop ' + lang}).setLngLat([s[0],s[1]])
        .setHTML(`<div dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><img class="bl b${s[7]}" src="${PIN_LOGOS[KEYS[s[7]]]}" alt="${t.b[s[7]]}"><b dir="auto">${esc(name)}</b>${sub ? `<p>${esc(sub)}</p>` : ''}<p>${esc(t.reg + reg(s[2]))}</p><a href="${esc(s[6])}" target="_blank" rel="noopener"><svg class="i"><use href="#map"/></svg>${t.go}</a></div>`).addTo(map);
    }

    const refresh = fit => {
      if(!map || !map.getSource('st')) return;
      if(pop) pop.remove();
      map.getSource('st').setData(geo());
      if(fit) map.fitBounds(bounds(), {padding:pad(), duration:900});
    };
    root.querySelectorAll('.reg').forEach(b => b.onclick = () => {
      region = +b.dataset.r;
      root.querySelectorAll('.reg').forEach(x => x.setAttribute('aria-pressed', x === b));
      const bar = b.parentElement, p = bar.getBoundingClientRect(), q = b.getBoundingClientRect();
      bar.scrollBy({left:q.left + q.width/2 - p.left - p.width/2, behavior:'smooth'});
      refresh(true);
    });
    // الضغط على شعار يخفي محطاته أو يظهرها، ودائمًا يبقى واحد ظاهر على الأقل
    root.querySelectorAll('.brand').forEach(b => b.onclick = () => {
      const i = +b.dataset.b; brands[i] = !brands[i];
      if(!brands.includes(true)) brands = brands.map((_,k) => k !== i);
      root.querySelectorAll('.brand').forEach(x => x.setAttribute('aria-pressed', brands[+x.dataset.b]));
      refresh(false);
    });

    try {
      if(!rtlSet){ rtlSet = true; maplibregl.setRTLTextPlugin(new URL('map-rtl.js', document.baseURI).href, false).catch(() => {}); }
      map = new maplibregl.Map({container:box, style:style(lang), bounds:bounds(), fitBoundsOptions:{padding:pad()}, minZoom:2.6, maxZoom:18, maxBounds:[[8,-14],[82,54]], dragRotate:false, pitchWithRotate:false, touchPitch:false, attributionControl:false,
        locale:{'NavigationControl.ZoomIn':t.zin,'NavigationControl.ZoomOut':t.zout,'Popup.Close':t.close,'Map.Title':t.map}});
    } catch(e){ fail(); return () => {}; }
    map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation();
    map.addControl(new maplibregl.AttributionControl({compact:false}), 'bottom-left');
    map.addControl(new maplibregl.NavigationControl({showCompass:false}), 'top-right');
    map.once('style.load', async () => {
      const [ls,lx,lp] = await Promise.all(KEYS.map(k => loadImg(PIN_LOGOS[k])));
      if(dead) return;
      const add = (id, img) => map.addImage(id, img, {pixelRatio:R}), T = .72, teal = '#00afaa', green = '#78c043';
      add('s1', pinRound(ls,40,false,teal,.76)); add('s1t', pinRound(ls,40,false,teal,.76,-T)); add('sn', pinRound(ls,46,true,teal,.76));
      add('p1', pinRound(lp,40,false,green,.8)); add('p1t', pinRound(lp,40,false,green,.8,T)); add('pn', pinRound(lp,46,true,green,.8));
      add('x1', pinPlate([[lx,50]],58,24,false,'#008c90','#fff')); add('x1t', pinPlate([[lx,50]],58,24,false,'#008c90','#fff',true)); add('xn', pinPlate([[lx,55]],64,27,true,'#008c90','#fff'));
      add('mn', pinPlate([[ls,29],[lp,33]],80,29,true,'#fff',teal));
      map.addSource('st', {type:'geojson',data:geo(),cluster:true,clusterRadius:58,clusterMaxZoom:11,clusterProperties:{x:['+',['case',['==',['get','b'],1],1,0]],p:['+',['case',['==',['get','b'],2],1,0]]}});
      const all = k => ['==',['get',k],['get','point_count']], pick = (s,x,p,m) => ['case',all('x'),x,all('p'),p,['>',['get','p'],0],m,s], base = {'icon-anchor':'bottom','icon-offset':[0,12],'icon-allow-overlap':true,'icon-ignore-placement':true};
      map.addLayer({id:'one',type:'symbol',source:'st',filter:['!',['has','point_count']],layout:{...base,'icon-image':['get','k'],'icon-size':['interpolate',['linear'],['zoom'],8,.85,14,1.15],'symbol-z-order':'viewport-y'}});
      map.addLayer({id:'many',type:'symbol',source:'st',filter:['has','point_count'],layout:{...base,'icon-image':pick('sn','xn','pn','mn'),
        'text-field':['to-string',['get','point_count']],'text-font':['Noto Sans Bold'],'text-size':11,'text-offset':pick(['literal',[1.82,-5]],['literal',[2.64,-3.26]],['literal',[1.82,-5]],['literal',[3.36,-3.45]]),'text-allow-overlap':true,'text-ignore-placement':true},paint:{'text-color':'#fff'}});
      // الدبوسان المائلان تتداخل صورتاهما، فالجهة المضغوطة تحدد: يمين نخلة ويسار المحطة
      map.on('click','one', e => {
        const side = f => { const p = f.properties; return !p.k.endsWith('t') || (p.b === 2) === (e.point.x >= map.project(f.geometry.coordinates).x); };
        card((e.features.find(side) || e.features[0]).properties.i);
      });
      map.on('click','many', async e => { const f = e.features[0]; const z = await map.getSource('st').getClusterExpansionZoom(f.properties.cluster_id); map.easeTo({center:f.geometry.coordinates, zoom:Math.max(z + .3, map.getZoom() + 1), duration:700}); });
      ['one','many'].forEach(l => { map.on('mouseenter', l, () => map.getCanvas().style.cursor = 'pointer'); map.on('mouseleave', l, () => map.getCanvas().style.cursor = ''); });
      box.dataset.ready = '1';
    });
    window.__smap = map;
    return () => { dead = true; if(map) map.remove(); };
  };
})();
