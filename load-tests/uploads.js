import http from 'k6/http';
import {check} from 'k6';
if (__ENV.TEST_ONLY !== 'yes' || !__ENV.BASE_URL || !__ENV.UPLOAD_PATH) throw new Error('Use an isolated test deployment and set TEST_ONLY=yes, BASE_URL and UPLOAD_PATH after adapting this template to its real API');
// Placeholder only: replace with a synthetic image fixture, actual form fields,
// authentication and response assertions before running. A 404 is a failure.
export const options = {scenarios:{uploads:{executor:'constant-arrival-rate',rate:25,timeUnit:'1s',duration:'1h',preAllocatedVUs:100,maxVUs:2000}},thresholds:{http_req_failed:['rate<0.01'],checks:['rate>0.99']}};
export default function(){const res=http.post(`${__ENV.BASE_URL}${__ENV.UPLOAD_PATH}`,{});check(res,{'upload accepted':r=>r.status===201});}
