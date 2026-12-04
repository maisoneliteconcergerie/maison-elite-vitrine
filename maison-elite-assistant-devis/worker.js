const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Allow-Methods": "GET,POST,OPTIONS" };
const json = (data,status=200)=>new Response(JSON.stringify(data),{status,headers:{...cors,"Content-Type":"application/json"}});
function ref(){return "ME-"+new Date().toISOString().slice(0,10).replaceAll("-","")+"-"+crypto.randomUUID().slice(0,8).toUpperCase()}
export default {
 async fetch(req,env){
  const url=new URL(req.url);
  if(req.method==="OPTIONS")return new Response(null,{headers:cors});
  if(url.pathname==="/api/quote"&&req.method==="POST"){
   try{
    const ip=req.headers.get("CF-Connecting-IP")||"unknown";
    const body=await req.json();
    const required=["profile","name","email","phone","city","type"];
    if(required.some(k=>!String(body[k]||"").trim())||!Array.isArray(body.services)||!body.services.length||!body.consent)return json({error:"Merci de compléter les champs obligatoires."},400);
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email))return json({error:"Adresse e-mail invalide."},400);
    const refNo=ref(),now=new Date().toISOString();
    await env.DB.prepare(`INSERT INTO quotes (reference,created_at,status,profile,name,company,email,phone,city,type,surface,rooms,bathrooms,units,frequency,services,start_date,message,estimate,ip_hash) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(refNo,now,"Nouveau",body.profile,body.name,body.company||"",body.email,body.phone,body.city,body.type,body.surface||"",body.rooms||"",body.bathrooms||"",body.units||"1",body.frequency||"",body.services.join(", "),body.start||"",body.message||"",body.estimate||"",await hash(ip)).run();
    let emailSent=false;
    if(env.RESEND_API_KEY&&env.FROM_EMAIL){
      const summary=`Référence : ${refNo}\nProfil : ${body.profile}\nNom : ${body.name}\nSociété : ${body.company||"-"}\nE-mail : ${body.email}\nTéléphone : ${body.phone}\nVille : ${body.city}\nLogement : ${body.type} · ${body.surface||"surface non précisée"} m²\nPrestations : ${body.services.join(", ")}\nFréquence : ${body.frequency||"-"}\nEstimation ménage : ${body.estimate||"-"}\nMessage : ${body.message||"-"}`;
      const send=async(to,subject,text)=>fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":`Bearer ${env.RESEND_API_KEY}`,"Content-Type":"application/json"},body:JSON.stringify({from:env.FROM_EMAIL,to:[to],subject,text})});
      const a=await send(body.email,"Votre demande de devis — MAISON ÉLITE",`Bonjour ${body.name},\n\nNous avons bien reçu votre demande (référence ${refNo}).\n\nLes tarifs affichés sont indicatifs. Le devis définitif sera confirmé après étude du logement et validation des prestations.\n\nBien cordialement,\nMAISON ÉLITE CONCIERGERIE\ncontact.maisonelite@gmail.com`);
      const b=await send(env.NOTIFY_EMAIL||"contact.maisonelite@gmail.com",`Nouvelle demande de devis ${refNo}`,summary);
      emailSent=a.ok&&b.ok;
    }
    return json({ok:true,reference:refNo,emailSent});
   }catch(e){return json({error:"Erreur lors de l'enregistrement. Réessayez ou contactez-nous par e-mail."},500)}
  }
  if(url.pathname==="/api/admin/quotes"&&req.method==="GET"){
   if(!env.ADMIN_TOKEN||req.headers.get("Authorization")!==`Bearer ${env.ADMIN_TOKEN}`)return json({error:"Non autorisé"},401);
   const {results}=await env.DB.prepare("SELECT reference,created_at,status,profile,name,email,phone,city,type,services,estimate FROM quotes ORDER BY created_at DESC LIMIT 200").all();
   return json({quotes:results});
  }
  if (env.ASSETS) return env.ASSETS.fetch(req);
  return new Response("MAISON ÉLITE — API opérationnelle",{headers:cors});
 }
};
async function hash(value){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}