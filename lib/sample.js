'use strict';
const {extraction,comparison} = require('./workflow');
// Fabricated values; no real names, images, party identifiers or results.
function sampleWorkflow(){
 const parties=['A','B'];
 const irev=extraction({model:'sample-model-one',fields:{accredited:100,valid:90,rejected:5,'party:A':50,'party:B':40}},{model:'sample-model-two',fields:{accredited:100,valid:90,rejected:5,'party:A':50,'party:B':40}},parties,120);
 const citizen=extraction({model:'sample-model-one',fields:{accredited:100,valid:90,rejected:6,'party:A':50,'party:B':40}},{model:'sample-model-two',fields:{accredited:100,valid:90,rejected:7,'party:A':50,'party:B':40}},parties,120);
 return {sample:true,notice:'Only INEC declares results.',unit:'Fictional demonstration unit',registered:120,irev,citizen,comparison:comparison(citizen.fields,irev.fields,['accredited','valid','rejected','party:A','party:B'])};
}
module.exports={sampleWorkflow};
