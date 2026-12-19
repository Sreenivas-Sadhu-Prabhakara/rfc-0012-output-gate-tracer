import {gates,initialState,traceSamples,worksheet} from './core.mjs';
const $=id=>document.getElementById(id),example='0 0\n1 0\n0 0\n0 1\n0 1\n0 0';let current;
function add(parent,tag,text,className){const el=document.createElement(tag);el.textContent=text;if(className)el.className=className;parent.append(el);return el;}
function render(){
  if(!current)return;
  const position=Number($('position').value),state=position?current.rows[position-1].state:initialState();
  $('position-value').textContent=position;$('back').disabled=position===0;$('next').disabled=position===current.rows.length;
  $('metrics').replaceChildren();for(const [n,label]of[[position,'samples inspected'],[state.waits,'wait observations'],[state.transferred,'bit handoffs']]){const box=add($('metrics'),'div','','metric');add(box,'strong',n);add(box,'span',label);}
  $('status').textContent=gates[state.gate];$('signals').textContent=`OUTREQST = ${state.outRequest} · Host-bit signal = ${state.hostBit} · Word loaded: ${state.loaded?'yes':'no'}`;
  $('rows').replaceChildren();for(const r of current.rows.slice(0,position)){const row=add($('rows'),'tr','');add(row,'td',r.number);add(row,'td',`${r.input.strobe} ${r.input.ready}`);add(row,'td',r.note);}
}
function calculate(){try{current=traceSamples($('samples').value);$('error').textContent='';$('download').disabled=false;$('position').disabled=false;$('position').max=current.rows.length;$('position').value=current.rows.length;render();}catch(e){current=null;$('error').textContent=e.message;$('download').disabled=true;$('position').disabled=true;$('back').disabled=true;$('next').disabled=true;$('metrics').replaceChildren();$('rows').replaceChildren();$('status').textContent='Fix the samples to inspect a trace.';$('signals').textContent='No valid trace.';$('position-value').textContent='0';}}
$('calculate').addEventListener('click',calculate);$('samples').addEventListener('input',calculate);
$('example').addEventListener('click',()=>{$('samples').value=example;calculate();});
$('position').addEventListener('input',render);
$('back').addEventListener('click',()=>{$('position').value=Number($('position').value)-1;render();});
$('next').addEventListener('click',()=>{$('position').value=Number($('position').value)+1;render();});
$('download').addEventListener('click',()=>{if(!current)return;const url=URL.createObjectURL(new Blob([worksheet(current,Number($('position').value))],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='output-gate-trace.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});calculate();
