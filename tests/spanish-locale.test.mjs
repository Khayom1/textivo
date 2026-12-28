import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

test('six complete studio dictionaries share canonical keys and placeholders; locale IDs are strict',()=>{
  const source=readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
  const start=source.indexOf('const dict ='),end=source.indexOf('function t(key)',start);
  assert(start>=0&&end>start);
  const {dict,resolveLocale}=vm.runInNewContext(source.slice(start,end)+'\n({dict,resolveLocale})');
  const keys=Object.keys(dict.en).sort();
  assert.equal(keys.length,186);
  const tokens=value=>(value.match(/\{\w+\}/g)||[]).sort();
  for(const locale of ['en','ru','tg','es','fr','pt-BR']){
    assert.equal(resolveLocale(locale),locale);
    assert.deepEqual(Object.keys(dict[locale]).sort(),keys);
    for(const key of keys){
      assert.equal(typeof dict[locale][key],'string');
      assert(dict[locale][key].trim(),key);
      assert.deepEqual(tokens(dict[locale][key]),tokens(dict.en[key]),key);
    }
  }
  for(const locale of [undefined,null,'unknown','ES','constructor','__proto__','toString',['es'],['fr'],['pt-BR'],'pt-br','PT-BR',{toString(){return 'es'}},42]){
    assert.equal(resolveLocale(locale),'en');
  }
});
