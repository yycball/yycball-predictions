const DIVISIONS = [
['Senior / Boys / Division 1',338646],['Senior / Boys / Division 2',338647],['Senior / Boys / Division 3',338648],
['Senior / Girls / Division 1',338655],['Senior / Girls / Division 2',338656],['Senior / Girls / Division 3',338657],
['Junior / Boys / Division 1',338651],['Junior / Boys / Division 2',338652],['Junior / Boys / Division 3',338653],
['Junior / Girls / Division 1',338659],['Junior / Girls / Division 2',338660],['Junior / Girls / Division 3',338661]
];
const SOURCE='https://leagues.teamlinkt.com/leagues/getAllEvents/37488';
const response=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
function text(s){return String(s??'').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/<[^>]+>/g,'').trim();}
function team(html){const m=String(html??'').match(/class\s*=\s*["']tooltips["'][^>]*>([\s\S]*?)<\/span>/i);return m?text(m[1]):'';}
function score(html){const tail=String(html??'').split('</a>')[1]||'',m=tail.match(/\(\s*(\d+)\s*\)/);return m?Number(m[1]):null;}
function parse(r){const d=String(r['0']??'').trim().replace(/^[A-Za-z]{3}\s+/,'');const m=d.match(/^([A-Za-z]{3,9})\s+(\d{1,2}),\s*(\d{4})$/);const months=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];const month=m?months.indexOf(m[1].slice(0,3).toLowerCase()):-1;const date=month<0?'':`${m[3]}-${String(month+1).padStart(2,'0')}-${m[2].padStart(2,'0')}`;const id=String(r['2']??'').match(/\/event\/37488\/(\d+)/);const loc=String(r['5']??'').match(/>([^<]*)<\/a>/i);return {id:id?id[1]:'',date,time:text(r['1']),home:team(r['3']),away:team(r['4']),hs:score(r['3']),as:score(r['4']),location:loc?text(loc[1]):'',type:'League'};}
async function fetchSchedule(division,season){const body=new URLSearchParams({season_id:String(season),'filters[tier]':String(division),schedule_type:'regular_season',type:'schedule',status:'all',start:'0',length:'200',draw:'1',team_id:'all',is_league_site:'1',show_games_only:'1'});const r=await fetch(SOURCE,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','X-Requested-With':'XMLHttpRequest'},body:body.toString(),signal:AbortSignal.timeout(15000)});if (!r.ok) {
  const contentType = r.headers.get('content-type') || 'Unknown';
  const server = r.headers.get('server') || 'Unknown';
  const cfRay = r.headers.get('cf-ray') || 'Not provided';
  const requestId = r.headers.get('x-request-id') || 'Not provided';

  const responseBody = await r.text();

  console.error('TEAMLINKT REQUEST FAILED', {
    status: r.status,
    statusText: r.statusText,
    contentType: contentType,
    server: server,
    cfRay: cfRay,
    requestId: requestId,
    responseLength: responseBody.length,
    responseType: contentType.includes('html') ? 'HTML' : 'Other'
  });

  throw new Error(
    'TeamLinkt returned HTTP ' + r.status +
    ' (' + r.statusText + ')'
  );
}const json=await r.json();if(!Array.isArray(json.data))throw Error('Unexpected TeamLinkt response format');const games=json.data.map(parse);if(!games.length)throw Error('No games returned for this division');if(games.some(g=>!g.date||!g.home||!g.away))throw Error('Some TeamLinkt records could not be parsed');return games.sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time));}
export default {async fetch(request,env,ctx){const u=new URL(request.url);if(u.pathname==='/api/divisions')return response({seasonName:env.SEASON_NAME||'Basketball - Regular Season 2026-2027',divisions:DIVISIONS.map(([name,id])=>({name,id}))});if(u.pathname==='/api/games'){
if(request.method!=='GET')return response({error:'Method not allowed'},405);
const id=Number(u.searchParams.get('division'));if(!DIVISIONS.some(d=>d[1]===id))return response({error:'Invalid division'},400);
const season=env.SEASON_ID||'62547';if(!/^\d+$/.test(season))return response({error:'Invalid season configuration'},500);
try{const games=await fetchSchedule(id,season);return response({division:DIVISIONS.find(d=>d[1]===id)[0],games,updated:new Date().toISOString()});}catch(e){return response({error:'Unable to retrieve TeamLinkt schedule',detail:String(e.message||e)},502);}}
if(u.pathname.startsWith('/api/'))return response({error:'Not found'},404);
return env.ASSETS.fetch(request);
}};
