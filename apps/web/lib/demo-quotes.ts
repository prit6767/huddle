import type {WorksheetQuote} from './worksheet';
// Fictional, intentionally incomplete teaching examples. Never customer data.
export const demoQuotes:WorksheetQuote[]=[
 {id:1,name:'Fictional Oak & Ridge Roofing',price:'14800',pricing:'Fixed price',items:{
  work:{status:'Included',evidence:'Sample page 1: Remove and replace one layer of asphalt shingles.'},
  removal:{status:'Included',evidence:'Sample page 1: Debris hauled away; magnetic nail sweep included.'},
  permits:{status:'Included',evidence:'Sample page 2: Contractor obtains and pays for roofing permit.'},
  repairs:{status:'Unclear',evidence:'Sample page 2: Three sheets of decking included. Extra sheets $95 each with owner approval.'},
  warranty:{status:'Included',evidence:'Sample page 2: Ten-year workmanship warranty. Product warranty separate.'},
  tax:{status:'Included',evidence:'Sample page 1: Tax included in stated total.'}
 }},
 {id:2,name:'Fictional Summit Home Exteriors',price:'13200',pricing:'Estimate',items:{
  work:{status:'Included',evidence:'Sample page 1: Tear off one layer and install asphalt shingles.'},
  removal:{status:'Not specified',evidence:'No cleanup or disposal wording in this fictional excerpt.'},
  permits:{status:'Not specified',evidence:'No permit responsibility or cost stated in this fictional excerpt.'},
  repairs:{status:'Excluded',evidence:'Sample page 1: Decking replacement excluded; priced following tear-off.'},
  warranty:{status:'Included',evidence:'Sample page 1: Five-year labor warranty included.'},
  tax:{status:'Not specified',evidence:'Tax treatment not stated in this fictional excerpt.'}
 }}
];
