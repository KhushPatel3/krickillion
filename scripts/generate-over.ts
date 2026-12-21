import {prompts} from '../src/lib/game';
const date=process.argv[2]||new Date().toISOString().slice(0,10);if(!/^\d{4}-\d\d-\d\d$/.test(date))throw Error('Date must be YYYY-MM-DD');const hash=[...date].reduce((n,c)=>n+c.charCodeAt(0),0);const pool=[...prompts].sort((a,b)=>a.id.localeCompare(b.id));const chosen=Array.from({length:7},(_,i)=>pool[(hash+i*11)%pool.length]);if(new Set(chosen.map(x=>x.id)).size!==7)throw Error('Duplicate prompt generated');console.log(JSON.stringify({date,ids:chosen.map(x=>x.id),questions:chosen.map(x=>x.question)},null,2));

