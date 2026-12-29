import test from 'node:test';import A from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const src=fs.readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
const section=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
test('actual Normalize, remember, Undo and Redo handlers retain current row snapshots and single history entry',()=>{
 const cb={},rows=[[{nodeValue:'  Салом ',style:'red'},{nodeValue:' ҷаҳон  ',style:'blue'}],[{nodeValue:'\tCafe\u0301\tmonde  ',style:'green'},{nodeValue:'x\u00a0 y ',style:'orange'}]];
 const editor={children:rows,get innerHTML(){return JSON.stringify(this.children)},set innerHTML(s){this.children=JSON.parse(s)}};
 const initial=editor.innerHTML,previews=[];
 const env=vm.createContext({editor,document:{createTreeWalker(root){let i=0;return {nextNode:()=>root[i++]}}},NodeFilter:{SHOW_TEXT:4},$:id=>({addEventListener:(_,f)=>cb[id]=f}),t:k=>k,normalizeLines(){},updatePreview(){previews.push(editor.innerHTML)},setTextToolStatus(){},undoStack:[],redoStack:[],lastRememberedHTML:initial});
 vm.runInContext(section('function remember(){','const textTemplates=')+section('function editorTextNodes(','function escapeRegExp(')+section('$("trimSpacesBtn").addEventListener','$("removeBlankBtn").addEventListener')+section('$("undoBtn").addEventListener','$("resetBtn").addEventListener'),env);
 cb.trimSpacesBtn();const after=editor.innerHTML;
 A.deepEqual(editor.children.map(row=>row.map(n=>n.nodeValue).join('')),['Салом ҷаҳон','Cafe\u0301\tmonde x\u00a0 y']);A.deepEqual(editor.children.map(row=>row.map(n=>n.style)),[['red','blue'],['green','orange']]);
 A.equal(vm.runInContext('undoStack.length',env),1);A.equal(previews.length,1);
 cb.trimSpacesBtn();A.equal(vm.runInContext('undoStack.length',env),1);A.equal(previews.length,1);
 cb.undoBtn();A.equal(editor.innerHTML,initial);A.equal(vm.runInContext('redoStack.length',env),1);
 cb.redoBtn();A.equal(editor.innerHTML,after);A.equal(vm.runInContext('undoStack.length',env),1);
 A.deepEqual(previews,[after,initial,after]);
});
