// VALUATION private Google Shopping bridge. Cloudflare Workers module.
const ORIGIN = "https://nate858242.github.io";
const HEADERS = {"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type, Authorization","Cache-Control":"no-store","Vary":"Origin","Content-Type":"application/json; charset=utf-8"};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:HEADERS})}
function clean(x,n=250){return typeof x==="string"?x.trim().slice(0,n):""}
function safeLink(x){try{const u=new URL(x);return u.protocol==="https:"&&!u.username&&!u.password&&u.hostname!=="serpapi.com"&&!u.hostname.endsWith(".serpapi.com")?u.href:null}catch{return null}}
function mapResults(data){return (Array.isArray(data?.shopping_results)?data.shopping_results:[]).filter(x=>typeof x.title==="string"&&typeof x.source==="string"&&Number.isFinite(x.extracted_price)&&x.extracted_price>0&&/^\$\s*[\d,.]+$/.test(String(x.price||"").trim())&&!x.installment&&!/\b(per month|monthly|deposit)\b|\/mo\b/i.test(x.title+" "+(x.price||""))).slice(0,24).map(x=>({title:clean(x.title),merchant:clean(x.source,100),price:x.extracted_price,currency:"USD",url:safeLink(x.product_link)||safeLink(x.link),condition:clean(x.second_hand_condition,100),delivery:clean(x.delivery,150)}))}
async function handle(request,env,fetcher=fetch){
if(request.headers.get("Origin")!==ORIGIN)return json({error:"Origin not allowed"},403);
if(request.method==="OPTIONS")return new Response(null,{status:204,headers:HEADERS});
if(request.method!=="POST"||new URL(request.url).pathname!=="/prices")return json({error:"Not found"},404);
if(!env.SERPAPI_KEY||!env.APP_TOKEN)return json({error:"Pricing service has not been configured"},503);
if(request.headers.get("Authorization")!=="Bearer "+env.APP_TOKEN)return json({error:"Incorrect connection token"},401);
let body;try{const raw=await request.text();if(raw.length>2048)return json({error:"Request too large"},413);body=JSON.parse(raw)}catch{return json({error:"Invalid request"},400)}
const q=clean(body?.query,180),barcode=clean(body?.barcode,14);if(!q||q.length<3||barcode&&!/^\d{8,14}$/.test(barcode))return json({error:"Enter a product name or barcode"},400);
const u=new URL("https://serpapi.com/search.json");u.search=new URLSearchParams({engine:"google_shopping",q,gl:"us",hl:"en",api_key:env.SERPAPI_KEY}).toString();
try{const res=await fetcher(u,{signal:AbortSignal.timeout(25000)});if(res.status===429)return json({error:"Search quota or rate limit reached. No automatic retry."},429);if(!res.ok)return json({error:"Shopping provider returned HTTP "+res.status},502);const data=await res.json();if(data.error)return json({error:"Shopping provider could not complete this search"},502);return json({query:q,checkedAt:new Date().toISOString(),results:mapResults(data)})}catch{return json({error:"Shopping provider unavailable"},502)}
}
export default {fetch(request,env){return handle(request,env)}};
