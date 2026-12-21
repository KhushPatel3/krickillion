import {prompts,entities} from '../src/lib/game';
const esc=(s:string)=>s.replaceAll("'","''");
const promptSql=prompts.map(p=>`insert into prompts(id,category,question,ground_truth_rule,edge_case_notes,prior_weights) values('${esc(p.id)}','${esc(p.category)}','${esc(p.question)}','${esc(p.note)}','Aliases and historical records count when documented.','${JSON.stringify(p.prior)}') on conflict(id) do update set category=excluded.category,question=excluded.question,ground_truth_rule=excluded.ground_truth_rule;`).join('\n');
const entitySql=entities.map(e=>`insert into entities(id,name) values('${esc(e.id)}','${esc(e.name)}') on conflict(id) do update set name=excluded.name;\n${e.aliases.map(a=>`insert into entity_aliases(entity_id,alias,normalized_alias) values('${esc(e.id)}','${esc(a)}','${esc(a.toLowerCase())}') on conflict do nothing;`).join('\n')}`).join('\n');
console.log('-- Apply output to Supabase SQL editor after 001_init.sql\n'+promptSql+'\n'+entitySql);

