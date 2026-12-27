/* صفحة خريطة الفروع. البيانات في stations.js */
(() => {
  const REGIONS = [['الوسطى','Central'],['الغربية','Western'],['الشرقية','Eastern'],['القصيم','Qassim'],['الجنوبية','Southern'],['الشمالية','Northern']];
  const CITY_EN = {'الرياض':'Riyadh','بريدة':'Buraydah','مكة المكرمة':'Makkah','الدمام':'Dammam','جدة':'Jeddah','عسير':'Asir','جازان':'Jazan','حفر الباطن':'Hafar Al-Batin','الطائف':'Taif','المدينة المنورة':'Madinah','تبوك':'Tabuk','الخرج':'Al-Kharj','الهفوف':'Hofuf','الرس':'Ar Rass','حائل':'Hail','صامطة':'Samtah','الخبر':'Khobar','بيشة':'Bisha','صبيا':'Sabya','عنيزة':'Unaizah','الأحساء':'Al-Ahsa','رفحاء':'Rafha','محايل عسير':'Muhayil Asir','أبوعريش':'Abu Arish','عيون الجواء':'Uyun Al-Jiwa','الجبيل':'Jubail','حالة عمار':'Halat Ammar','رياض الخبراء':'Riyadh Al-Khabra','الليث':'Al-Lith','سيهات':'Saihat','سلوى':'Salwa','البجادية':'Al-Bijadyah','الخاصرة':'Al-Khasirah','الزلفي':'Zulfi','النعيرية':'Nairyah','الشملي':'Ash Shamli','البدائع':'Al-Badai','العارضة':'Al-Aridhah','نجران':'Najran','خميس مشيط':'Khamis Mushait','عقلة الصقور':'Uqlat As-Suqur','الأفلاج':'Al-Aflaj','حريملاء':'Huraymila','المذنب':'Al-Mithnab','البكيرية':'Al-Bukayriyah','حوطة بني تميم':'Hotat Bani Tamim','المزاحمية':'Al-Muzahimiyah','عفيف':'Afif','ملهم':'Malham','القويعية':'Al-Quwayiyah','الدوادمي':'Dawadmi','القوز':'Al-Qawz','الدرب':'Ad-Darb','الجموم':'Al-Jumum','شرورة':'Sharurah','روضة سدير':'Rawdat Sudair','أحد رفيدة':'Ahad Rafidah','تثليث':'Tathlith','وادي الدواسر':'Wadi Ad-Dawasir','ينبع':'Yanbu','خيبر':'Khaybar','عرعر':'Arar','القرية العليا':'Qaryat Al-Ulya','عنك':'Anak','صفوى':'Safwa','حرض':'Haradh','خريص':'Khurais','الخفجي':'Khafji'};
  const TXT = {
    ar:{all:'كل المناطق',filter:'المنطقة',go:'الاتجاهات',fail:'تعذّر عرض الخريطة. حدّث الصفحة أو جرّب متصفحًا آخر.',zin:'تكبير',zout:'تصغير',close:'إغلاق',reg:'المنطقة ',map:'خريطة فروع ساسكو'},
    en:{all:'All',filter:'Region',go:'Directions',fail:'The map could not be shown. Refresh the page or try another browser.',zin:'Zoom in',zout:'Zoom out',close:'Close',reg:'',map:'Map of SASCO stations'}
  };
  // حدود تقريبية حول المملكة، لإظهار أسماء المدن داخلها فقط
  const AREA = {type:'Polygon',coordinates:[[[34.45,28],[34.85,29.42],[36.1,29.35],[37.4,30.1],[37.9,30.6],[37.1,31.55],[39.1,32.15],[42,31.2],[44.7,29.3],[46.4,29.15],[47.6,28.6],[48.6,28.55],[50.35,26.9],[50.32,25.7],[50.75,24.9],[51.3,24.25],[52.5,23],[55.2,22.7],[55.1,20],[52,18.95],[48.9,18.2],[47.4,17.05],[45.2,17.35],[43.35,17.25],[43.1,16.55],[42.7,16.3],[41.4,16.6],[38.7,20.5],[36.9,24.5],[34.45,28]]]};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let region = -1, rtlSet = false;

  // خريطة مصغّرة من نقاط الفروع لكل منطقة
  const PX = x => (x - 34.2) * 2.85, PY = y => (32.6 - y) * 3.15;
  function mini(r){
    const o = KSA_OUTLINE.map((p,i) => (i ? 'L' : 'M') + PX(p[0]).toFixed(1) + ' ' + PY(p[1]).toFixed(1)).join('') + 'Z';
    const dots = on => STATIONS.sasco.filter(s => (r < 0 || s[2] === r) === on).map(s => `M${PX(s[0]).toFixed(1)} ${PY(s[1]).toFixed(1)}h0`).join('');
    return `<svg viewBox="0 0 63 53" aria-hidden="true"><path class="o" d="${o}"/><path class="d" d="${dots(false)}"/><path class="d on" d="${dots(true)}"/></svg>`;
  }

  const loadImg = src => new Promise((ok,no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  // دبوس فيه شعار ساسكو. badge = مساحة لعدد الفروع المتجمعة
  function pin(mark, w, badge){
    const R = 3, pad = 5, extra = badge ? 9 : 0, h = w * 1.27, c = document.createElement('canvas');
    c.width = (w + pad * 2 + extra * 2) * R; c.height = (h + pad * 2 + extra) * R;
    const g = c.getContext('2d'); g.scale(R,R); g.translate(pad + extra, pad + extra);
    const r = w / 2, a = .62;
    g.beginPath(); g.arc(r, r, r, Math.PI - a, a, false); g.quadraticCurveTo(r + r * .42, h * .82, r, h); g.quadraticCurveTo(r - r * .42, h * .82, r - r * Math.cos(a), r + r * Math.sin(a)); g.closePath();
    const f = g.createLinearGradient(0,0,w,h); f.addColorStop(0,'#0c82a7'); f.addColorStop(1,'#00afaa');
    g.shadowColor = 'rgba(0,10,25,.55)'; g.shadowBlur = 4 * R; g.shadowOffsetY = 1.5 * R; g.fillStyle = f; g.fill();
    g.shadowColor = 'transparent'; g.lineWidth = 1.6; g.strokeStyle = '#fff'; g.stroke();
    const m = w * .64; g.imageSmoothingQuality = 'high'; g.drawImage(mark, r - m / 2, r - m / 2, m, m);
    if(badge){ g.beginPath(); g.roundRect(w - 13, -9, 24, 17, 8.5); g.fillStyle = '#fff'; g.fill(); }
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

  const geo = () => ({type:'FeatureCollection',features:STATIONS.sasco.map((s,i) => [s,i]).filter(([s]) => region < 0 || s[2] === region).map(([s,i]) => ({type:'Feature',properties:{i},geometry:{type:'Point',coordinates:[s[0],s[1]]}}))});
  function bounds(){
    const a = STATIONS.sasco.filter(s => region < 0 || s[2] === region), x = a.map(s => s[0]), y = a.map(s => s[1]);
    return [[Math.min(...x),Math.min(...y)],[Math.max(...x),Math.max(...y)]];
  }

  // ترسم الصفحة داخل العنصر وترجع دالة الإغلاق
  window.mountStationsMap = function(root, lang){
    const t = TXT[lang], reg = i => REGIONS[i][lang === 'ar' ? 0 : 1];
    root.innerHTML = `<div class="regs" role="group" aria-label="${t.filter}">${[-1,0,1,2,3,4,5].map(i => `<button type="button" class="reg" data-r="${i}" aria-pressed="${i === region}">${mini(i)}<span>${i < 0 ? t.all : reg(i)}</span></button>`).join('')}</div><div class="smap" aria-label="${t.map}"></div>`;
    const box = root.querySelector('.smap');
    let map = null, pop = null, dead = false;
    const fail = () => { box.innerHTML = `<div class="fempty">${t.fail}</div>`; };
    const pad = () => { const n = box.clientWidth < 600; return {top:n ? 58 : 66, bottom:n ? 26 : 34, left:n ? 30 : 60, right:n ? 30 : 60}; };

    function card(i){
      const s = STATIONS.sasco[i], city = lang === 'ar' ? s[4] : CITY_EN[s[4]] || s[4];
      const sub = lang === 'ar' && s[5] && s[5] !== s[4] ? `${city}، ${s[5]}` : city;
      if(pop) pop.remove();
      pop = new maplibregl.Popup({offset:{bottom:[0,-46],top:[0,6],left:[18,-22],right:[-18,-22],'bottom-left':[0,-46],'bottom-right':[0,-46],'top-left':[0,6],'top-right':[0,6]},maxWidth:'270px',className:'spop ' + lang}).setLngLat([s[0],s[1]])
        .setHTML(`<div dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><b dir="auto">${esc(s[3])}</b><p>${esc(sub)}</p><p>${esc(t.reg + reg(s[2]))}</p><a href="${esc(s[6])}" target="_blank" rel="noopener"><svg class="i"><use href="#map"/></svg>${t.go}</a></div>`).addTo(map);
    }

    root.querySelectorAll('.reg').forEach(b => b.onclick = () => {
      region = +b.dataset.r;
      root.querySelectorAll('.reg').forEach(x => x.setAttribute('aria-pressed', x === b));
      if(!map || !map.getSource('st')) return;
      if(pop) pop.remove();
      map.getSource('st').setData(geo());
      map.fitBounds(bounds(), {padding:pad(), duration:900});
    });

    try {
      if(!rtlSet){ rtlSet = true; maplibregl.setRTLTextPlugin(new URL('map-rtl.js', document.baseURI).href, false).catch(() => {}); }
      map = new maplibregl.Map({container:box, style:style(lang), bounds:bounds(), fitBoundsOptions:{padding:pad()}, minZoom:3.2, maxZoom:18, maxBounds:[[24,9],[66,38]], dragRotate:false, pitchWithRotate:false, touchPitch:false, attributionControl:false,
        locale:{'NavigationControl.ZoomIn':t.zin,'NavigationControl.ZoomOut':t.zout,'Popup.Close':t.close,'Map.Title':t.map}});
    } catch(e){ fail(); return () => {}; }
    map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation();
    map.addControl(new maplibregl.AttributionControl({compact:false}), 'bottom-left');
    map.addControl(new maplibregl.NavigationControl({showCompass:false}), 'top-right');
    map.once('style.load', async () => {
      const mark = await loadImg(SASCO_MARK);
      if(dead) return;
      map.addImage('pin', pin(mark,30,false), {pixelRatio:3});
      map.addImage('pins', pin(mark,38,true), {pixelRatio:3});
      map.addSource('st', {type:'geojson',data:geo(),cluster:true,clusterRadius:44,clusterMaxZoom:11});
      map.addLayer({id:'one',type:'symbol',source:'st',filter:['!',['has','point_count']],layout:{'icon-image':'pin','icon-anchor':'bottom','icon-offset':[0,4],'icon-allow-overlap':true,'icon-ignore-placement':true,'symbol-z-order':'viewport-y'}});
      map.addLayer({id:'many',type:'symbol',source:'st',filter:['has','point_count'],layout:{'icon-image':'pins','icon-anchor':'bottom','icon-offset':[0,4],'icon-allow-overlap':true,'icon-ignore-placement':true,
        'text-field':['to-string',['get','point_count']],'text-font':['Noto Sans Bold'],'text-size':11,'text-offset':[1.64,-4.42],'text-allow-overlap':true,'text-ignore-placement':true},paint:{'text-color':'#07527a'}});
      map.on('click','one', e => card(e.features[0].properties.i));
      map.on('click','many', async e => { const f = e.features[0]; const z = await map.getSource('st').getClusterExpansionZoom(f.properties.cluster_id); map.easeTo({center:f.geometry.coordinates, zoom:Math.max(z + .3, map.getZoom() + 1), duration:700}); });
      ['one','many'].forEach(l => { map.on('mouseenter', l, () => map.getCanvas().style.cursor = 'pointer'); map.on('mouseleave', l, () => map.getCanvas().style.cursor = ''); });
      box.dataset.ready = '1';
    });
    window.__smap = map;
    return () => { dead = true; if(map) map.remove(); };
  };
})();
