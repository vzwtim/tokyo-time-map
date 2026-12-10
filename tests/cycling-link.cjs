const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'../dist/old-roads.js'),'utf8');
for(const search of ['', '?cycling=1', '?cycling=0', '?cycling=unexpected']){
 const elements=new Map();
 const $=id=>{if(!elements.has(id))elements.set(id,{hidden:false,style:{},dataset:{},setAttribute(k,v){this[k]=String(v)},addEventListener(){}});return elements.get(id)};
 const context=vm.createContext({requestDraw(){},$,URLSearchParams,location:{search},bindMapSheet:()=>()=>{},document:{addEventListener(){}},window:{addEventListener(){}}});
 vm.runInContext(source,context);
 assert.equal($('roadCycling')['aria-pressed'],String(search==='?cycling=1'));
 assert.equal($('roadCyclingNote').hidden,search!=='?cycling=1');
}
console.log('PASS: cycling deep link initializes the toggle and legend; other queries leave the normal map intact.');
