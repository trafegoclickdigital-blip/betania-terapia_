import {neon} from '@neondatabase/serverless';
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
async function contact(request){
  if(request.method!=='POST')return json({ok:false},405);
  const origin=request.headers.get('Origin');
  const site=request.headers.get('Sec-Fetch-Site');
  if((site && site!=='same-origin') || (origin && origin!==new URL(request.url).origin))return json({ok:false},403);
  if(!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||''))return json({ok:false},415);
  if(Number(request.headers.get('Content-Length'))>4096)return json({ok:false},413);
  let lead;
  try{
    const content=await request.text();
    if(content.length>4096)return json({ok:false},413);
    lead=JSON.parse(content);
  }catch{return json({ok:false},400)}
  const invalid=()=>json({ok:false},422);
  if(!lead||lead.website||lead.autorizado!==true||typeof lead.nome!=='string'||typeof lead.celular!=='string'||typeof lead.email!=='string')return invalid();
  const nome=lead.nome.trim().replace(/\s+/g,' '), email=lead.email.trim(), celular=lead.celular;
  if(nome.length<2||nome.length>100||!/[\p{L}]/u.test(nome)||/[<>\x00-\x1f]/.test(nome)
     ||email.length>254||!/^[^@\s<>]+@[^@\s<>.]+(?:\.[^@\s<>.]+)+$/u.test(email)
     ||!/^55[1-9]\d9\d{8}$/.test(celular)||/^(\d)\1{10}$/.test(celular.slice(2)))return invalid();
  if(!process.env.DATABASE_URL)return json({ok:false},503);
  try {
    const sql=neon(process.env.DATABASE_URL);
    const phone='+'+celular;
    const cutoff=new Date(Date.now()-300000).toISOString();
    await sql`INSERT INTO betania_leads (id, nome, celular, email, consentimento)
      SELECT ${crypto.randomUUID()}, ${nome}, ${phone}, ${email}, 'Contato para informações e agendamento v1'
      WHERE NOT EXISTS (
        SELECT 1 FROM betania_leads WHERE celular=${phone} AND email=${email} AND recebido_em >= ${cutoff}
      )`;
    return json({ok:true},201);
  }catch{return json({ok:false},503)}
}
export default { fetch: contact };
