const {test} = require('node:test');
const assert = require('node:assert/strict');
const {extraction, comparison} = require('../lib/workflow');
const one={model:'model-a',fields:{accredited:100,valid:90,rejected:5,'party:A':50,'party:B':40}};
const two={model:'model-b',fields:{...one.fields}};
test('agreement and checks can produce a checked reading',()=>assert.equal(extraction(one,two,['A','B'],110).state,'Machine-read and checked'));
test('missing required model field is unknown and goes to review',()=>{const b={model:'model-b',fields:{...two.fields}};delete b.fields['party:B'];const result=extraction(one,b,['A','B'],110);assert.equal(result.fields['party:B'],null);assert.deepEqual(result.reviewFields,['party:B']);assert.equal(result.state,'Under review')});
test('a one vote model disagreement goes to review',()=>{const b={model:'model-b',fields:{...two.fields,valid:91}};assert.deepEqual(extraction(one,b,['A','B'],110).reviewFields,['valid'])});
test('matching models with failing arithmetic go to review',()=>{const r=extraction(one,two,['A','B'],90);assert.equal(r.state,'Under review');assert.ok(r.flags.includes('accredited_exceeds_registered'))});
test('same model identity is not independent',()=>assert.throws(()=>extraction(one,one,['A','B'],110)));
test('requires a known party list so missing scores are never silently accepted',()=>assert.throws(()=>extraction(one,two,[],110)));
test('unconfirmed differences remain unclear; duplicate reviews do not count twice',()=>{const a={valid:10},b={valid:11};assert.equal(comparison(a,b,['valid']).status,'Unclear');assert.equal(comparison(a,b,['valid'],[{reviewerId:'x',decision:'confirm-difference'},{reviewerId:'x',decision:'confirm-difference'}]).status,'Unclear');assert.equal(comparison(a,b,['valid'],[{reviewerId:'x',decision:'confirm-difference'},{reviewerId:'y',decision:'confirm-difference'}]).status,'Different')});
test('each expected field is required for a match',()=>{assert.equal(comparison({valid:10},{valid:10},['valid','rejected']).status,'Unclear');assert.equal(comparison({valid:10},{valid:10},['valid']).status,'Match');assert.equal(comparison(null,{},['valid']).status,'Waiting')});

test('individual differences are not shown as confirmed before review',()=>{const r=comparison({valid:10},{valid:11},['valid']);assert.equal(r.fields[0].result,'Under review')});
