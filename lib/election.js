'use strict';
// Pure validation helpers. Null means unknown; never infer unreadable fields.
const number = n => Number.isSafeInteger(n) && n >= 0;
function validateFigures({registered, accredited, valid, rejected, partyScores}) {
  const flags = [];
  for (const [key, value] of Object.entries({registered, accredited, valid, rejected})) {
    if (value != null && !number(value)) throw new TypeError(`${key} must be a non-negative integer or null`);
  }
  if (partyScores != null && (typeof partyScores !== 'object' || Array.isArray(partyScores))) throw new TypeError('partyScores must be an object or null');
  const scores = partyScores == null ? null : Object.values(partyScores);
  if (scores && scores.some(n => n != null && !number(n))) throw new TypeError('party scores must be non-negative integers or null');
  // An empty table cannot prove that party scores sum to valid votes.
  if (scores && scores.length && scores.every(number) && number(valid) && scores.reduce((a,b)=>a+b,0) !== valid) flags.push('party_scores_do_not_add_to_valid');
  if (number(valid) && number(rejected) && number(accredited) && valid + rejected > accredited) flags.push('votes_cast_exceed_accredited');
  if (number(accredited) && number(registered) && accredited > registered) flags.push('accredited_exceeds_registered');
  return flags;
}
function turnout(units) {
  let registered = 0, cast = 0, covered = 0;
  for (const u of units) {
    // Only read units with all three figures can contribute to the denominator.
    if (u.read === true && number(u.registered) && u.registered > 0 && number(u.valid) && number(u.rejected)) {
      registered += u.registered; cast += u.valid + u.rejected; covered++;
    }
  }
  return {percent: registered ? cast / registered * 100 : null, covered, registered, votesCast: cast};
}
function compareFields(citizen, irev, reviewerConfirmed = false) {
  if (!citizen || !irev) return 'Waiting';
  const keys = new Set([...Object.keys(citizen), ...Object.keys(irev)]);
  if (!keys.size) return 'Unclear';
  let different = false, unclear = false;
  for (const key of keys) {
    const a = citizen[key], b = irev[key];
    if (a == null || b == null) { unclear = true; continue; }
    if (!number(a) || !number(b)) throw new TypeError('comparison fields must be non-negative integers or null');
    if (a !== b) different = true;
  }
  if (different) return reviewerConfirmed === true ? 'Different' : 'Unclear';
  return unclear ? 'Unclear' : 'Match';
}
function modelAgreement(first, second) {
  if (!first || !second || !first.model || !second.model || first.model === second.model) throw new TypeError('two different model identities are required');
  const keys = new Set([...Object.keys(first.fields || {}), ...Object.keys(second.fields || {})]);
  const fields = {}, review = [];
  for (const key of keys) {
    const a = first.fields?.[key], b = second.fields?.[key];
    if ((a != null && !number(a)) || (b != null && !number(b))) throw new TypeError('model readings must be non-negative integers or null');
    fields[key] = number(a) && a === b ? a : null;
    if (fields[key] === null) review.push(key);
  }
  return {fields, review};
}
module.exports = {validateFigures, turnout, compareFields, modelAgreement};
