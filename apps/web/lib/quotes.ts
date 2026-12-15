export type ScopeStatus = 'included' | 'excluded' | 'not-mentioned' | 'unclear' | 'allowance' | 'optional';
export type Evidence = { page: number; text: string };
export type ScopeItem = { label: string; status: ScopeStatus; detail: string; evidence?: Evidence };
export type Quote = { id: string; company: string; priceCents: number; note: string; scope: ScopeItem[] };
export const statusLabels: Record<ScopeStatus, string> = { included: 'Included', excluded: 'Excluded', 'not-mentioned': 'Not mentioned', unclear: 'Unclear', allowance: 'Allowance', optional: 'Optional' };
export const money = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
export const sampleQuotes: Quote[] = [
  {id:'oak',company:'Oak & Ridge Roofing',priceCents:1480000,note:'Fixed price · tax included',scope:[
    {label:'Existing roof removal',status:'included',detail:'One layer',evidence:{page:1,text:'Remove and dispose of one layer of existing asphalt shingles.'}},
    {label:'Debris removal',status:'included',detail:'Haul-away + magnetic sweep',evidence:{page:1,text:'All debris hauled away. Magnetic nail sweep included.'}},
    {label:'Decking repairs',status:'allowance',detail:'3 sheets included',evidence:{page:2,text:'Includes replacement of up to 3 sheets of decking. Additional sheets $95 each, subject to owner approval.'}},
    {label:'Permit',status:'included',detail:'Contractor obtains permit',evidence:{page:2,text:'Contractor to obtain and pay for required roofing permit.'}},
    {label:'Labor warranty',status:'included',detail:'10 years',evidence:{page:2,text:'Workmanship warranty: 10 years. Manufacturer product warranty separate.'}}]},
  {id:'summit',company:'Summit Home Exteriors',priceCents:1320000,note:'Estimate · tax not stated',scope:[
    {label:'Existing roof removal',status:'included',detail:'One layer',evidence:{page:1,text:'Tear off existing roof: one layer.'}},
    {label:'Debris removal',status:'not-mentioned',detail:'Ask contractor to confirm'},
    {label:'Decking repairs',status:'excluded',detail:'Priced after inspection',evidence:{page:1,text:'Decking replacement excluded. Any needed repairs priced following tear-off.'}},
    {label:'Permit',status:'not-mentioned',detail:'Ask contractor to confirm'},
    {label:'Labor warranty',status:'included',detail:'5 years',evidence:{page:1,text:'Five-year labor warranty included.'}}]},
  {id:'cedar',company:'Cedar Roofing Co.',priceCents:1565000,note:'Fixed price · tax included',scope:[
    {label:'Existing roof removal',status:'included',detail:'Up to two layers',evidence:{page:1,text:'Removal of up to two layers of existing roofing included.'}},
    {label:'Debris removal',status:'included',detail:'Haul-away included',evidence:{page:1,text:'Includes dumpster, disposal, and final jobsite cleanup.'}},
    {label:'Decking repairs',status:'allowance',detail:'5 sheets included',evidence:{page:2,text:'Five sheets of replacement decking included. Extra sheets $110 per sheet with written approval.'}},
    {label:'Permit',status:'included',detail:'Permit fee included',evidence:{page:1,text:'Roofing permit fee included in total.'}},
    {label:'Labor warranty',status:'included',detail:'10 years',evidence:{page:2,text:'Ten-year workmanship warranty included.'}}]},
];
export function priceDifference(a: Quote, b: Quote) { return a.priceCents - b.priceCents; }
export function questionsFor(quote: Quote): string[] {
  return quote.scope.flatMap(item => {
    if(item.status === 'not-mentioned') return [`Does your price include ${item.label.toLowerCase()}? Please confirm the scope and any additional charge in writing.`];
    if(item.status === 'excluded') return [`How would ${item.label.toLowerCase()} be priced, and will you get my written approval before proceeding?`];
    if(item.status === 'allowance') return [`For ${item.label.toLowerCase()}, please confirm the included amount and how any additional work is approved.`];
    if(item.status === 'unclear') return [`Please clarify what is covered for ${item.label.toLowerCase()}.`];
    return [];
  });
}

export const hvacQuotes: Quote[] = [
 {id:'air',company:'Clear Air Heating',priceCents:980000,note:'Fixed price · tax included',scope:[
 {label:'Equipment',status:'included',detail:'3-ton heat pump',evidence:{page:1,text:'Install one 3-ton heat pump and matching indoor air handler.'}},
 {label:'Old equipment removal',status:'included',detail:'Removal and disposal',evidence:{page:1,text:'Remove and dispose of existing indoor and outdoor equipment.'}},
 {label:'Duct repairs',status:'allowance',detail:'Two connections included',evidence:{page:2,text:'Includes repair of two duct connections. Additional repairs require a separate written price and approval.'}},
 {label:'Permit',status:'included',detail:'Fee included',evidence:{page:2,text:'Required mechanical permit and inspection fee included.'}},
 {label:'Labor warranty',status:'included',detail:'2 years',evidence:{page:2,text:'Two-year installation labor warranty. Parts warranty is separate.'}}]},
 {id:'comfort',company:'Comfort Works',priceCents:870000,note:'Estimate · tax not stated',scope:[
 {label:'Equipment',status:'included',detail:'3-ton heat pump',evidence:{page:1,text:'Supply and install a 3-ton heat pump system.'}},
 {label:'Old equipment removal',status:'not-mentioned',detail:'Ask about disposal'},
 {label:'Duct repairs',status:'excluded',detail:'Separate quote',evidence:{page:1,text:'Ductwork repairs excluded and quoted separately if needed.'}},
 {label:'Permit',status:'not-mentioned',detail:'Confirm fee and responsibility'},
 {label:'Labor warranty',status:'unclear',detail:'Duration not stated',evidence:{page:1,text:'Installation warranty provided. Contact office for terms.'}}]},
 {id:'homeair',company:'Home Air Co.',priceCents:1040000,note:'Fixed price · tax included',scope:[
 {label:'Equipment',status:'included',detail:'3-ton heat pump',evidence:{page:1,text:'3-ton heat pump with matching air handler included.'}},
 {label:'Old equipment removal',status:'included',detail:'Disposal included',evidence:{page:1,text:'Existing equipment removal and disposal included.'}},
 {label:'Duct repairs',status:'allowance',detail:'Four connections included',evidence:{page:2,text:'Repair up to four duct connections. Other ductwork priced separately with written approval.'}},
 {label:'Permit',status:'included',detail:'Contractor arranges inspection',evidence:{page:1,text:'Mechanical permit, fee and inspection coordination included.'}},
 {label:'Labor warranty',status:'included',detail:'5 years',evidence:{page:2,text:'Five-year labor warranty; manufacturer parts terms supplied separately.'}}]}
];
export function scopeDiffers(quotes: Quote[], index: number) {
 return new Set(quotes.map(q=>`${q.scope[index].status}|${q.scope[index].detail}`)).size>1;
}
