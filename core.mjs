export const gates = Object.freeze({strobe:'Wait for STROBE = 1',high:'Wait for RFNBIT = 1',low:'Wait for RFNBIT = 0',done:'One bit handoff complete; stop at connector A'});
export function parseSamples(text){
  if(typeof text!=='string')throw new TypeError('Enter signal samples.');
  if(text.length>4096)throw new RangeError('Keep samples under 4,096 characters.');
  const lines=text.split(/\r?\n/).map((line,i)=>({line:line.trim(),number:i+1})).filter(x=>x.line);
  if(lines.length>64)throw new RangeError('Use at most 64 sample rows.');
  return lines.map(({line,number})=>{const match=line.match(/^([01])(?:\s*,\s*|\s+)([01])$/);if(!match)throw new Error(`Line ${number}: enter two binary values, STROBE then RFNBIT.`);return {strobe:Number(match[1]),ready:Number(match[2])};});
}
export function initialState(){return {gate:'strobe',outRequest:1,hostBit:0,loaded:false,transferred:0,waits:0};}
export function sample(state,input){
  if(!input||![0,1].includes(input.strobe)||![0,1].includes(input.ready))throw new Error('Both sampled signals must be numeric 0 or 1.');
  const s={...state};let note;
  switch(s.gate){
    case 'strobe':
      if(input.strobe===1){s.loaded=true;s.outRequest=0;s.gate='high';note='Load the word and clear OUTREQST. Next gate: RFNBIT high.';}
      else{s.waits++;note='Wait: no data-word strobe. OUTREQST remains asserted.';}break;
    case 'high':
      if(input.ready===1){s.hostBit=1;s.gate='low';note='Assert the host-bit signal. Next gate: RFNBIT low.';}
      else{s.waits++;note='Wait: RFNBIT is low; the host-bit signal is not asserted.';}break;
    case 'low':
      if(input.ready===0){s.hostBit=0;s.gate='done';s.transferred=1;note='Connector A clears the host-bit signal. One bit handoff complete.';}
      else{s.waits++;note='Wait: RFNBIT is still high; keep the host-bit signal asserted.';}break;
    case 'done':note='Outside this bounded model: no further bits or message end inferred.';break;
    default:throw new Error('Unknown gate.');
  }
  return {state:s,note};
}
export function traceSamples(text){
  const samples=parseSamples(text),rows=[];let state=initialState();
  samples.forEach((input,i)=>{const before=state.gate;const next=sample(state,input);state=next.state;rows.push({number:i+1,input,before,state,note:next.note});});
  return {samples,rows,state};
}
export function worksheet(r,through=r.rows.length){
  if(!Number.isInteger(through)||through<0||through>r.rows.length)throw new RangeError('Choose an existing trace position.');
  const state=through?r.rows[through-1].state:initialState();
  return ['Output Gate Tracer — original educational subset',`Through sample ${through} of ${r.rows.length}: ${gates[state.gate]}`,`OUTREQST=${state.outRequest}; host-bit=${state.hostBit}; completed handoffs=${state.transferred}; wait observations=${state.waits}`,'',...r.rows.slice(0,through).map(r=>`${r.number}. ${r.input.strobe} ${r.input.ready}: ${r.note}`),'','Each sample evaluates one active gate; observations are not clock cycles. Stops at connector A, not message end. Missing B destination and undefined LSTWD behavior are not reconstructed.','RFC 12 status UNKNOWN. https://www.rfc-editor.org/rfc/rfc12.txt'].join('\n');
}
