import {readFileSync, statSync} from 'node:fs';
import {neon} from '@neondatabase/serverless';
const html=readFileSync('public/index.html','utf8');
const css=readFileSync('public/estilo.css','utf8');
const localPaths=[...html.matchAll(/(?:href|src)="([^"#]+)"/g),...css.matchAll(/url\(([^)]+)\)/g)]
  .map(m=>m[1]).filter(path=>!path.startsWith('https:'));
for(const path of localPaths){
  if(!statSync('public/'+path).isFile())throw new Error('Arquivo ausente: '+path);
}
console.log('Página inicial e arquivos locais conferidos.');
if(process.env.DATABASE_URL){
  try {
    const sql=neon(process.env.DATABASE_URL);
    await sql`CREATE TABLE IF NOT EXISTS betania_leads (
      id TEXT PRIMARY KEY NOT NULL,
      nome TEXT NOT NULL,
      celular TEXT NOT NULL,
      email TEXT NOT NULL,
      recebido_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      consentimento TEXT NOT NULL
    )`;
    await sql`CREATE INDEX IF NOT EXISTS betania_leads_contato
             ON betania_leads(celular, email, recebido_em)`;
    console.log('Tabela betania_leads pronta.');
  }catch{
    throw new Error('Falha ao preparar betania_leads. Confira a conexão Neon e as permissões do banco.');
  }
}else{
  console.warn('DATABASE_URL ausente. Somente o contato direto por WhatsApp estará disponível até conectar o Neon e fazer um novo deploy.');
  // Apenas na saída gerada na Vercel. O formulário original permanece no GitHub.
  if(process.env.VERCEL==='1'){
    const {writeFileSync}=await import('node:fs');
    const fallback=html
      .replace('<form id="pedido"', '<form id="pedido" hidden')
      .replace('Deixe seu contato e continue a conversa comigo pelo WhatsApp.', 'Fale comigo diretamente pelo WhatsApp.')
      .replace(/<p class="privacy">[^<]+<\/p>/,'')
      .replace('<div id="recebido" hidden','<div id="recebido"')
      .replace('<h3>Recebi seu pedido.</h3>', '<h3>Atendimento pelo WhatsApp</h3>')
      .replace('O agendamento será combinado pelo WhatsApp. Se a conversa não abrir, use o botão abaixo.', 'Toque no botão para consultar os horários disponíveis.')
      .replace('Preenchi%20o%20formul%C3%A1rio%20no%20site%20e%20gostaria','Gostaria');
    writeFileSync('public/index.html',fallback);
  }
}
