'use strict';
// Domain rules only. This module does not authenticate users, persist evidence,
// invoke models or publish results. Server/database controls are still required.
const {validateFigures, modelAgreement} = require('./election');
const FIELDS = ['accredited', 'valid', 'rejected'];
const count = v => Number.isSafeInteger(v) && v >= 0;
function extraction(first, second, partyIds, registered) {
  if (!Array.isArray(partyIds) || !partyIds.length || new Set(partyIds).size !== partyIds.length || partyIds.some(p => typeof p !== 'string' || !p || p.includes(':'))) throw new TypeError('a unique, non-empty party list is required');
  const expected = [...FIELDS, ...partyIds.map(p => `party:${p}`)];
  function select(model) {
    const fields = Object.create(null);
    for (const key of expected) fields[key] = model?.fields?.[key] ?? null;
    return {model:model?.model, fields};
  }
  const result = modelAgreement(select(first), select(second));
  const scores = Object.fromEntries(partyIds.map(p => [p, result.fields[`party:${p}`]]));
  const flags = validateFigures({registered, accredited:result.fields.accredited, valid:result.fields.valid, rejected:result.fields.rejected, partyScores:scores});
  return {fields:result.fields, reviewFields:result.review, flags, state:result.review.length || flags.length ? 'Under review' : 'Machine-read and checked'};
}
// Each review is a separate human decision for this comparison. A caller must
// authenticate reviewers, bind entries to the correct task, and store them immutably.
function comparison(citizen, irev, expectedFields, reviews = []) {
  if (!citizen || !irev) return {status:'Waiting', fields:[]};
  if (!Array.isArray(expectedFields) || !expectedFields.length || new Set(expectedFields).size !== expectedFields.length) throw new TypeError('expected fields are required');
  const fields = expectedFields.map(key => {
    const a = citizen[key] ?? null, b = irev[key] ?? null;
    if ((a !== null && !count(a)) || (b !== null && !count(b))) throw new TypeError('values must be non-negative integers or null');
    return {key, citizen:a, irev:b, result:a === null || b === null ? 'Unclear' : a === b ? 'Match' : 'Different'};
  });
  if (fields.some(f=>f.result === 'Different')) {
    const confirmations = new Set(reviews.filter(r=>r && typeof r.reviewerId === 'string' && r.reviewerId.trim() && r.decision === 'confirm-difference').map(r=>r.reviewerId.trim()));
    const confirmed = confirmations.size >= 2;
    return {status:confirmed ? 'Different' : 'Unclear', fields:confirmed ? fields : fields.map(f => f.result === 'Different' ? {...f, result:'Under review'} : f)};
  }
  return {status:fields.some(f=>f.result === 'Unclear') ? 'Unclear' : 'Match', fields};
}
module.exports = {extraction, comparison};
