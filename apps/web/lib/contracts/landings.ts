export const landings = {
 lease: {
  type:'lease', title:'Lease scanner', first:'Check the rent.', last:'Then the extras.',
  description:'Scan a lease for deposits, recurring charges and move-out deadlines. Paste the rent or renewal section to start.',
  example:'The tenant shall pay a non-refundable cleaning fee of $180 upon signing.',
  takeaway:'The $180 cleaning fee is due when you sign. The wording says you won’t get it back.',
  question:'Is this separate from the security deposit?',
  checks:[['Before move-in','Add up the first rent payment, deposits and one-time fees. Mark which amounts the lease says you can get back.'],['Every month','Look beyond base rent for parking, utility billing and pet charges. Ask for an example of a full monthly bill.'],['Before moving out','Find the end date and count back from it using the notice period. Check how and where to send notice.']]
 },
 employment: {
  type:'employment',title:'Employment agreement scanner',first:'Check the offer.',last:'Read the terms.',
  description:'Scan your employment agreement for pay conditions, repayment clauses and restrictions on future work. Start with one paragraph from the offer.',
  example:'The employee shall repay the $2,000 signing bonus if they resign within 12 months.',
  takeaway:'If you quit in the first year, this clause says you must pay back the full $2,000.',
  question:'Does the amount decrease for each month I work?',
  checks:[['Guaranteed pay','Separate base pay from bonuses that depend on targets or approval. Ask when you become eligible for the first payment.'],['Money you may owe','Search for training, relocation and signing payments. Note which departures trigger repayment and how the amount is calculated.'],['After the job','Check whether limits on clients or outside work continue after you leave. Find the duration and activities named in the text.']]
 },
 subscription: {
  type:'subscription',title:'Subscription renewal scanner',first:'Find the date.',last:'Avoid surprises.',
  description:'Scan a subscription or membership for renewal dates, cancellation windows and exit fees. Paste the terms from your signup email.',
  example:'The plan automatically renews for one year unless canceled at least 30 days prior to renewal.',
  takeaway:'To stop another year from starting, you need to cancel at least 30 days before renewal.',
  question:'What is my exact cancellation deadline and how do I get confirmation?',
  checks:[['Trial end','Find the first paid date and the price after any introductory discount. Check which payment method will be charged.'],['Commitment','Compare the billing cycle with the length of the plan. A monthly payment can be part of a full-year commitment.'],['Cancellation method','Find where to cancel and whether notice must be received in advance. Keep the confirmation and check the final charge.']]
 },
 fees: {
  type:'other',title:'Unexpected fee scanner',first:'Check the bill.',last:'Spot extra fees.',
  description:'Scan a bill, service agreement or notice for surcharges, late fees and conditional payments. Start with the line you don’t recognize.',
  example:'A late fee of $25 shall be charged for each overdue invoice.',
  takeaway:'The fee applies to each overdue invoice. Two late invoices could add $50.',
  question:'Is the charge applied once per invoice or repeated every month?',
  checks:[['What triggers the fee?','Look for a missed deadline, a specific payment method or a minimum balance. Compare the condition with what happened.'],['How often does it apply?','Check for phrases like “per day” and “per transaction.” Look for a cap or a grace period nearby.'],['Where was it agreed?','Compare the bill with the original price and any attached fee schedule. Ask for the line that explains the difference.']]
 }
} as const;
export type Topic=keyof typeof landings;
export function scannerPath(key:string){
 return Object.hasOwn(landings,key)?'/scan/'+key:'/review';
}
