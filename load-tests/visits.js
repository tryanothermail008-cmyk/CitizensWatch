import http from 'k6/http';
import {check} from 'k6';
if (__ENV.TEST_ONLY !== 'yes' || !__ENV.BASE_URL) throw new Error('Explicit TEST_ONLY=yes and BASE_URL for an isolated test environment are required');
export const options = {scenarios:{visits:{executor:'constant-arrival-rate',rate:278,timeUnit:'1s',duration:'1h',preAllocatedVUs:500,maxVUs:5000}},thresholds:{http_req_failed:['rate<0.01'],checks:['rate>0.99']}};
export default function(){const res=http.get(`${__ENV.BASE_URL}/`);check(res,{'page responds successfully':r=>r.status===200});}
