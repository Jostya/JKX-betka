"use strict";

const paths = {
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>' ,
  map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6zM9 3v15M15 6v15"/>',
  book:'<path d="M4 19a2 2 0 0 1 2-2h14M6 3h14v19H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2 5h8m-8 4h6"/>',
  glossary:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18m4-12h4m-4 4h4"/>',
  award:'<circle cx="12" cy="9" r="5"/><path d="m9 13-2 8 5-3 5 3-2-8"/>',
  profile:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/>',
  teacher:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-4 0h8m-8-9 3-3 2 2 3-3"/>',
  key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8m-3 3 3 3m-1-5 3 3"/>',
  bolt:'<path d="M13 2 4 14h7l-1 8 10-12h-7l1-8z"/>',
  flame:'<path d="M12 22a7 7 0 0 0 7-7c0-5-5-8-6-13-1 5-2 7-4 8-1-1-1-2-1-3-2 3-3 5-3 8a7 7 0 0 0 7 7z"/><path d="M12 22a3 3 0 0 0 3-3c0-2-1-3-3-5-1 2-3 3-3 5a3 3 0 0 0 3 3z"/>',
  users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2m1-15a3 3 0 0 1 0 6m2 3a4 4 0 0 1 3 4v2"/>',
  headset:'<path d="M4 14v-2a8 8 0 0 1 16 0v5a4 4 0 0 1-4 4h-3"/><rect x="3" y="12" width="5" height="6" rx="2"/><rect x="16" y="12" width="5" height="6" rx="2"/>',
  leaf:'<path d="M20 4C9 3 4 8 5 15s16 7 15-11zM3 21l11-11"/>',
  coins:'<ellipse cx="10" cy="7" rx="6" ry="3"/><path d="M4 7v6c0 2 3 3 6 3m6-9v4M4 10c0 2 3 3 6 3m-6 0v3c0 2 3 3 6 3"/><ellipse cx="16" cy="14" rx="5" ry="3"/><path d="M11 14v4c0 3 10 3 10 0v-4"/>',
  chat:'<path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H10l-5 4v-4H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM7 9h10m-10 4h7"/>',
  building:'<path d="M3 21h18M5 21V3h10v18m0-13h4v13M8 7h4m-4 4h4m-4 4h4m-3 6v-3"/>',
  home:'<path d="m3 11 9-8 9 8m-2-2v12H5V9m5 12v-7h4v7"/>',
  shield:'<path d="m12 3 8 3v5c0 5-3 8-8 10-5-2-8-5-8-10V6l8-3zm-3 9 2 2 4-5"/>',
  drop:'<path d="M12 3C10 7 5 11 5 15a7 7 0 0 0 14 0c0-4-5-8-7-12zm-3 13a3 3 0 0 0 3 3"/>',
  flow:'<path d="M4 6h16m-16 6h16m-16 6h16M15 3l5 3-5 3m-6 0-5 3 5 3m6 0 5 3-5 3"/>',
  tree:'<path d="M12 22v-6m0-13-7 8h3l-4 6h16l-4-6h3l-7-8z"/>',
  bench:'<path d="M5 12V6h14v6M3 12h18v4H3zM6 16v4m12-4v4"/>',
  wrench:'<path d="M21 5l-4 4-2-2 4-4a6 6 0 0 0-8 7l-7 7a2 2 0 0 0 3 3l7-7a6 6 0 0 0 7-8z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  heart:'<path d="M12 20S3 15 3 9a5 5 0 0 1 9-2 5 5 0 0 1 9 2c0 6-9 11-9 11z"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  chevron:'<path d="m9 6 6 6-6 6"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  star:'<path d="m12 3 3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1 3-6z"/>',
  expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  redo:'<path d="M19 11a7 7 0 1 0 0 5m0-10v5h-5"/>',
  print:'<path d="M7 8V3h10v5M6 17H3V8h18v9h-3m-11-3h10v7H7zm10-3h1"/>',
  chart:'<path d="M4 3v17h17M8 16v-4m5 4V8m5 8V5"/>',
  search:'<circle cx="10" cy="10" r="6"/><path d="m14 14 6 6"/>',
  pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2"/>'
};
const icon = (id, size=20) => '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[id]||paths.star)+'</svg>';
const artRoot = new URL('../assets/', document.currentScript.src);
const sceneSources = Object.fromEntries(Object.entries({
  district: 'pilot-map.webp',
  cutaway: 'house-common-core.webp',
  mascot: 'mascot.jpg',
  neighbors: 'neighbors.jpg',
  recycling: 'recycling.jpg'
}).map(([name, path]) => [name, new URL(path, artRoot).href]));

const Art = (() => {
  const line = (d, color, width=2, extra='') => '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
  const ellipse = (x,y,rx,ry,c) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
  const rect = (x,y,w,h,c,r=0) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
  function photo(name, label, className, width, height) {
    return '<img class="'+className+'" src="'+sceneSources[name]+'" alt="'+e(label)+'" width="'+width+'" height="'+height+'" decoding="async" draggable="false">';
  }
  function district() {
    return '<img class="district-photo" src="'+sceneSources.district+'" alt="Схема жилого района с домами и городскими службами" width="1360" height="907" decoding="sync" fetchpriority="high" draggable="false">';
  }
  function house() {
    return photo('cutaway','Разрез дома с крышей, квартирой, лифтом, лестницей, входом, подвалом и двором','cutaway-photo',1536,1024);
  }
  function privateHouse() {
    return photo('district','Частные дома с отдельными участками','private-photo',1536,1024);
  }
  function mascot() {
    return photo('mascot','Домыч с ключом','mascot-photo',512,512);
  }
  function network(linked, selected) {
    const points=[65,112,159,206,253];
    let out='<svg viewBox="0 0 560 310" class="network-art" aria-hidden="true"><defs><pattern id="net-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0v20" fill="none" stroke="#437169" stroke-width=".7"/></pattern></defs>'+
      rect(0,0,560,310,'#153b37',18)+rect(0,0,560,310,'url(#net-grid)',18)+
      '<path d="M262 102 409 42l124 62v149H262z" fill="#1d4d47" stroke="#4f8176" stroke-width="2"/>'+
      rect(409,111,95,124,'#316257',5)+rect(423,126,22,29,linked.includes(1)?'#ffe08a':'#173f3c',3)+
      rect(467,126,22,29,linked.includes(1)?'#ffe08a':'#173f3c',3)+rect(423,173,22,28,linked.includes(1)?'#ffd478':'#173f3c',3)+
      rect(467,173,22,28,linked.includes(1)?'#ffd478':'#173f3c',3);
    points.forEach((y,i)=>{
      const c=Lesson.services[i][1], on=linked.includes(i), target=119+i*25;
      const route='M52 '+y+'H'+(174+i*17)+'Q'+(190+i*17)+' '+y+' '+(200+i*17)+' '+target+'H386';
      if(on)out+=line(route,c,6)+line(route,'#ffffff',2,'class="city-current" stroke-dasharray="2 10" opacity=".9"');
      else out+=line('M52 '+y+'h35 M366 '+target+'h20','#648a82',4);
      if(selected===i)out+=ellipse(51,y,14,14,'#f5fff0');
      out+=ellipse(51,y,8,8,c)+ellipse(387,target,7,7,on?c:'#7f9c94');
    });
    if(linked.includes(0))out+=line('M431 219q10 17 18 0','#73ccff',3,'class="city-current" stroke-dasharray="3 6"');
    if(linked.includes(3))out+=line('M471 226q6-5 0-11m9 11q6-5 0-11m9 11q6-5 0-11','#ffac89',2);
    return out+'</svg>';
  }
  function tile(asset, className, index, columns) {
    const x=(index%columns)*100/(columns-1);
    const y=Math.floor(index/columns)*100;
    return '<span class="'+className+'" style="--scene-photo:url('+sceneSources[asset]+');--photo-x:'+x+'%;--photo-y:'+y+'%" aria-hidden="true"></span>';
  }
  function item(kind) {
    const index=['paper','bottle','jar','apple','tissue','box','banana','glass'].indexOf(kind);
    return tile('recycling','waste-photo',index,4);
  }
  function person(name) {
    const index=['Мира','Даня','Лена','Илья'].indexOf(name);
    return tile('neighbors','portrait-photo',index,2);
  }
  return {district, house, privateHouse, network, item, person, mascot};
})();
