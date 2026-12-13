const $=id=>document.getElementById(id);
const SAMPLES={
"EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v":{name:"USD Coin",symbol:"usdc",img:"assets/usdc.png",price:1,change:0.01,mcap:7.8e10,vol:9.5e9,fdv:7.8e10,spark:[1,1,1.001,.999,1,1,1]},
"So11111111111111111111111111111111111111112":{name:"Solana",symbol:"sol",img:"assets/sol.png?v=2",price:182,change:2.4,mcap:9.8e10,vol:4.2e9,fdv:1.05e11,spark:[165,170,168,175,179,176,182]},
"DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263":{name:"Bonk",symbol:"bonk",img:"assets/bonk.png",price:0.000018,change:-6.2,mcap:1.4e9,vol:1.8e8,fdv:1.55e9,spark:[.000022,.000021,.000023,.00002,.000019,.000019,.000018]},
"sample-risky":{name:"Risky Sample Token",symbol:"risk",img:"assets/risky.png?v=2",price:0.0042,change:-38,mcap:420000,vol:3100,fdv:9200000,spark:[.009,.008,.0075,.006,.005,.0046,.0042]}
};
let current=null;
// Bundled logo fallback by mint first, then symbol/name aliases.
// CoinGecko returns Wrapped SOL as symbol "wsol" (not "sol"), which used to
// miss this map and fall through to the risky icon. Risky is ONLY for the
// risky sample; unknown tokens get no bundled logo (letter placeholder).
const LOGO_BY_MINT={
"EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v":"assets/usdc.png",
"So11111111111111111111111111111111111111112":"assets/sol.png?v=2",
"DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263":"assets/bonk.png",
"sample-risky":"assets/risky.png?v=2"
};
const LOGO_BY_SYMBOL={usdc:"assets/usdc.png",sol:"assets/sol.png?v=2",wsol:"assets/sol.png?v=2",bonk:"assets/bonk.png"};
function bundledLogo(d,mint){
 if(mint&&LOGO_BY_MINT[mint])return LOGO_BY_MINT[mint];
 const sym=String(d?.symbol||"").toLowerCase().trim();
 if(LOGO_BY_SYMBOL[sym])return LOGO_BY_SYMBOL[sym];
 const name=String(d?.name||"").toLowerCase().trim();
 if(name==="solana"||name==="wrapped solana"||name==="wrapped sol")return"assets/sol.png?v=2";
 if(name==="usd coin")return"assets/usdc.png";
 if(name==="bonk")return"assets/bonk.png";
 return null;
}
function fmt(n){if(n==null||isNaN(n))return"—";if(Math.abs(n)<0.01)return"$"+n.toPrecision(3);return"$"+Intl.NumberFormat("en",{notation:"compact",maximumFractionDigits:2}).format(n)}
function score(d){
 const vr=d.mcap?d.vol/d.mcap:0, fd=d.mcap&&d.fdv?d.fdv/d.mcap:1;
 const parts={
  Liquidity:Math.min(30,Math.log10(Math.max(d.vol,1))*4),
  "Volume ratio":Math.min(25,vr*180),
  "Low dilution":Math.max(0,20-(fd-1)*8),
  Stability:Math.max(0,15-Math.abs(d.change||0)*0.35),
  "Market size":Math.min(10,Math.log10(Math.max(d.mcap,1))-3)
 };
 const total=Math.round(Object.values(parts).reduce((a,b)=>a+b,0));
 const flags=[];
 if(vr<0.01)flags.push("Very low volume vs market cap — hard to exit.");
 if(fd>2)flags.push("FDV is much higher than market cap — heavy future dilution.");
 if(Math.abs(d.change)>20)flags.push("Extreme 24h move — high volatility.");
 if(d.vol<50000)flags.push("24h volume under $50k — thin liquidity.");
 if(d.mcap<1000000)flags.push("Micro market cap under $1M — long-tail risk.");
 if(!flags.length)flags.push("No major red flags from market data. Still verify contract and holders on Solscan.");
 return{total:Math.max(0,Math.min(100,total)),parts,flags,vr,fd};
}
async function fetchCoinGecko(mint){
 // Keyless fallback works for demo; production should proxy with COINGECKO_API_KEY server-side (see README).
 const url=`https://api.coingecko.com/api/v3/coins/solana/contract/${encodeURIComponent(mint)}?localization=false&tickers=false&community_data=false&developer_data=false&sparkline=true`;
 const r=await fetch(url); if(!r.ok)throw new Error("CoinGecko "+r.status);
 const j=await r.json(), m=j.market_data||{};
 return{name:j.name,symbol:j.symbol,img:j.image?.large||j.image?.small,price:m.current_price?.usd,change:m.price_change_percentage_24h,mcap:m.market_cap?.usd,vol:m.total_volume?.usd,fdv:m.fully_diluted_valuation?.usd,spark:m.sparkline_7d?.price||[]};
}
function drawSpark(data){
 const c=$("spark"),x=c.getContext("2d");x.clearRect(0,0,c.width,c.height);
 if(!data||data.length<2)return;
 const min=Math.min(...data),max=Math.max(...data),range=max-min||1;
 x.beginPath();data.forEach((v,i)=>{const px=i/(data.length-1)*760+20,py=160-((v-min)/range)*130;i?x.lineTo(px,py):x.moveTo(px,py)});
 x.strokeStyle="#8bd450";x.lineWidth=5;x.lineJoin="round";x.stroke();
}
function render(d,mint,source){
 const s=score(d);current={d,s,mint};
 $("result").hidden=false;
 const bundled=bundledLogo(d,mint),coinImg=$("coinImg");
 coinImg.onerror=()=>{coinImg.onerror=null;coinImg.src=(bundled&&!coinImg.src.endsWith(bundled))?bundled:"data:image/gif;base64,R0lGODlhAQABAAAAACw="};
 coinImg.src=bundled||d.img||"data:image/gif;base64,R0lGODlhAQABAAAAACw=";
 $("name").textContent=d.name;$("symbol").textContent="$"+d.symbol+" • "+mint.slice(0,6)+"…";
 $("score").textContent=s.total;$("grade").textContent=s.total>=75?"HEALTHY":s.total>=50?"CAUTION":"HIGH RISK";
 $("grade").style.background=s.total>=75?"#8bd450":s.total>=50?"#ffd166":"#ff6b6b";
 $("price").textContent=fmt(d.price);$("change").textContent=(d.change>0?"+":"")+(d.change||0).toFixed(2)+"%";
 $("mcap").textContent=fmt(d.mcap);$("vol").textContent=fmt(d.vol);$("volratio").textContent=(s.vr*100).toFixed(2)+"%";$("fdv").textContent=s.fd.toFixed(2)+"×";
 $("flags").innerHTML=s.flags.map(f=>`<li>${f}</li>`).join("");
 $("bars").innerHTML=Object.entries(s.parts).map(([k,v])=>`<div class="bar"><span><b>${k}</b><b>${v.toFixed(1)}</b></span><div class="track"><div class="fill" style="width:${Math.min(100,v*3.3)}%"></div></div></div>`).join("");
 $("solscan").href="https://solscan.io/token/"+mint;
 $("status").textContent=source;drawSpark(d.spark);
}
async function run(){
 const mint=$("mint").value.trim();if(!mint)return;
 $("status").textContent="Fetching CoinGecko data…";
 try{render(await fetchCoinGecko(mint),mint,"Live CoinGecko data.")}
 catch(e){
   if(SAMPLES[mint])render(SAMPLES[mint],mint,"CoinGecko unavailable or rate-limited — showing sample data so the demo still works.");
   else $("status").textContent="Could not fetch that mint from CoinGecko. Check the address, or try a sample.";
 }
}
$("go").onclick=run;
document.querySelectorAll("[data-mint]").forEach(b=>b.onclick=()=>{$("mint").value=b.dataset.mint;run()});
$("copy").onclick=async()=>{if(!current)return;await navigator.clipboard.writeText(`${current.d.name} ($${current.d.symbol}) SolScan Score: ${current.s.total}/100. ${current.s.flags[0]} Data by CoinGecko.`);$("status").textContent="Summary copied."};
// ---- Share card: rich-black liquid glass, drawn on canvas ----
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function loadImg(src,cors){return new Promise(res=>{if(!src)return res(null);const i=new Image();if(cors)i.crossOrigin="anonymous";i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src})}
async function coinLogo(){
 const bundled=bundledLogo(current.d,current.mint);
 // Known tokens: bundled logo first, guaranteed correct and CORS-free
 // (live CoinGecko image host can fail CORS on canvas, e.g. Wrapped SOL).
 if(bundled){const img=await loadImg(bundled,false);if(img)return img}
 // Unknown tokens: live CoinGecko image, else null -> letter placeholder.
 // Never fall back to the risky icon unless it is the risky sample.
 return loadImg(current.d.img,true);
}
function wrapText(x,text,maxW,maxLines){
 const words=String(text).split(/\s+/),lines=[];let line="",truncated=false;
 for(const w of words){const t=line?line+" "+w:w;
  if(x.measureText(t).width>maxW&&line){lines.push(line);line=w;
   if(lines.length===maxLines){truncated=true;break}}else line=t}
 if(!truncated&&line)lines.push(line);
 if(truncated){let last=lines[maxLines-1];while(last.length>4&&x.measureText(last+"…").width>maxW)last=last.slice(0,-1);lines[maxLines-1]=last+"…"}
 return lines;
}
$("download").onclick=async()=>{
 if(!current)return;
 $("status").textContent="Preparing share card…";
 const{d,s,mint}=current;
 const grade=s.total>=75?"HEALTHY":s.total>=50?"CAUTION":"HIGH RISK";
 const accent=s.total>=75?"#8bd450":s.total>=50?"#ffd166":"#ff6b6b";
 const c=document.createElement("canvas");c.width=1200;c.height=630;const x=c.getContext("2d");
 // Rich black scene with ambient sage/teal glows + rings (mirrors site)
 x.fillStyle="#000";x.fillRect(0,0,1200,630);
 const glow=(cx,cy,r,col)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,col);g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)};
 glow(1050,60,520,"rgba(139,212,80,0.20)");glow(60,600,480,"rgba(45,140,130,0.18)");glow(600,640,420,"rgba(120,160,110,0.10)");
 x.strokeStyle="rgba(255,255,255,0.10)";x.lineWidth=1.5;
 x.beginPath();x.arc(1080,120,210,0,7);x.stroke();x.beginPath();x.arc(90,560,150,0,7);x.stroke();
 // Liquid glass panel
 const px=36,py=36,pw=1128,ph=558;
 x.save();x.shadowColor="rgba(0,0,0,0.65)";x.shadowBlur=48;x.shadowOffsetY=18;
 rr(x,px,py,pw,ph,38);const pg=x.createLinearGradient(px,py,px+pw,py+ph);
 pg.addColorStop(0,"rgba(255,255,255,0.13)");pg.addColorStop(0.45,"rgba(255,255,255,0.055)");pg.addColorStop(1,"rgba(255,255,255,0.03)");
 x.fillStyle=pg;x.fill();x.restore();
 const eg=x.createLinearGradient(px,py,px,py+ph);eg.addColorStop(0,"rgba(255,255,255,0.55)");eg.addColorStop(0.35,"rgba(255,255,255,0.16)");eg.addColorStop(1,"rgba(255,255,255,0.10)");
 rr(x,px,py,pw,ph,38);x.strokeStyle=eg;x.lineWidth=1.6;x.stroke();
 // Specular top highlight
 const sg=x.createLinearGradient(px+60,0,px+pw-60,0);sg.addColorStop(0,"rgba(255,255,255,0)");sg.addColorStop(0.5,"rgba(255,255,255,0.65)");sg.addColorStop(1,"rgba(255,255,255,0)");
 x.fillStyle=sg;rr(x,px+70,py+2,pw-140,3,2);x.fill();
 // Header
 x.textBaseline="alphabetic";
 x.strokeStyle="#8bd450";x.lineWidth=3;x.beginPath();x.arc(92,92,13,0,7);x.stroke();
 x.beginPath();x.arc(92,92,5.5,0,7);x.stroke();
 x.fillStyle="#fff";x.font="800 34px Arial, sans-serif";x.fillText("SolScan Score",120,104);
 const pill="Data by CoinGecko";x.font="700 21px Arial, sans-serif";const pillW=x.measureText(pill).width+44;
 rr(x,1128-pillW,66,pillW,44,22);x.fillStyle="rgba(139,212,80,0.14)";x.fill();x.strokeStyle="rgba(139,212,80,0.45)";x.lineWidth=1.4;x.stroke();
 x.fillStyle="#b7e58f";x.fillText(pill,1128-pillW+22,95);
 // Coin logo in glass circle
 const logo=await coinLogo(),lcx=152,lcy=215,lr=62;
 x.save();x.shadowColor="rgba(0,0,0,0.55)";x.shadowBlur=26;x.shadowOffsetY=10;
 x.beginPath();x.arc(lcx,lcy,lr+7,0,7);x.fillStyle="rgba(255,255,255,0.10)";x.fill();x.restore();
 x.beginPath();x.arc(lcx,lcy,lr+7,0,7);x.strokeStyle="rgba(255,255,255,0.4)";x.lineWidth=1.6;x.stroke();
 if(logo){x.save();x.beginPath();x.arc(lcx,lcy,lr,0,7);x.clip();
  x.fillStyle="#000";x.fillRect(lcx-lr,lcy-lr,lr*2,lr*2);
  const sc=Math.min((lr*2-8)/logo.width,(lr*2-8)/logo.height),dw=logo.width*sc,dh=logo.height*sc;
  x.drawImage(logo,lcx-dw/2,lcy-dh/2,dw,dh);x.restore()}
 else{ // No logo available: neutral letter placeholder, never the risky icon
  x.save();x.beginPath();x.arc(lcx,lcy,lr,0,7);x.clip();
  x.fillStyle="rgba(139,212,80,0.18)";x.fillRect(lcx-lr,lcy-lr,lr*2,lr*2);
  x.fillStyle="#d9f2c4";x.font="900 64px Arial, sans-serif";x.textAlign="center";
  x.fillText(String(d.symbol||d.name||"?").slice(0,1).toUpperCase(),lcx,lcy+23);
  x.textAlign="left";x.restore()}
 // Glass gloss over logo
 const lg=x.createLinearGradient(lcx,lcy-lr,lcx,lcy+lr);lg.addColorStop(0,"rgba(255,255,255,0.10)");lg.addColorStop(0.45,"rgba(255,255,255,0)");
 x.save();x.beginPath();x.arc(lcx,lcy,lr,0,7);x.clip();x.fillStyle=lg;x.fillRect(lcx-lr,lcy-lr,lr*2,lr*2);x.restore();
 // Name / symbol / mint
 let nameSize=56;x.font=`800 ${nameSize}px Arial, sans-serif`;
 while(x.measureText(d.name).width>520&&nameSize>30){nameSize-=4;x.font=`800 ${nameSize}px Arial, sans-serif`}
 x.fillStyle="#fff";x.fillText(d.name,248,208);
 const mintShort=mint&&mint.length>14?mint.slice(0,6)+"…"+mint.slice(-4):mint;
 x.font="600 27px Arial, sans-serif";x.fillStyle="rgba(230,242,232,0.72)";
 x.fillText("$"+String(d.symbol||"").toUpperCase()+"  •  Solana mint "+mintShort,248,250);
 // Grade pill
 x.font="800 22px Arial, sans-serif";const gw=x.measureText(grade).width+40;
 rr(x,248,270,gw,42,21);x.fillStyle=accent;x.fill();
 x.fillStyle="#0a1408";x.fillText(grade,248+20,299);
 // Score ring
 const rcx=958,rcy=228,rad=94;
 x.lineCap="round";x.lineWidth=21;x.strokeStyle="rgba(255,255,255,0.13)";
 x.beginPath();x.arc(rcx,rcy,rad,0,7);x.stroke();
 x.save();x.shadowColor=accent;x.shadowBlur=26;x.strokeStyle=accent;
 x.beginPath();x.arc(rcx,rcy,rad,-Math.PI/2,-Math.PI/2+Math.PI*2*(s.total/100));x.stroke();x.restore();
 x.textAlign="center";x.fillStyle="#fff";x.font="900 88px Arial, sans-serif";x.fillText(s.total,rcx,rcy+22);
 x.font="700 24px Arial, sans-serif";x.fillStyle="rgba(230,242,232,0.65)";x.fillText("/ 100",rcx,rcy+58);
 x.font="700 19px Arial, sans-serif";x.fillStyle="rgba(230,242,232,0.55)";x.fillText("HEALTH SCORE",rcx,rcy+rad+38);
 x.textAlign="left";
 // Sparkline (faint, under identity)
 if(d.spark&&d.spark.length>1){const sp=d.spark,min=Math.min(...sp),max=Math.max(...sp),rg=(max-min)||1;
  x.beginPath();sp.forEach((v,i)=>{const sx=84+i/(sp.length-1)*690,sy=352-((v-min)/rg)*34;i?x.lineTo(sx,sy):x.moveTo(sx,sy)});
  x.strokeStyle=accent+"99";x.lineWidth=3.5;x.lineJoin="round";x.stroke()}
 // Red flags (up to 2)
 x.font="700 20px Arial, sans-serif";x.fillStyle="rgba(230,242,232,0.55)";x.fillText("RED FLAGS",84,392);
 x.font="600 25px Arial, sans-serif";let fy=424;
 for(const f of s.flags.slice(0,2)){const lines=wrapText(x,f,1020,1);
  x.fillStyle=accent;x.beginPath();x.arc(94,fy-8,5,0,7);x.fill();
  x.fillStyle="rgba(245,250,246,0.94)";x.fillText(lines[0],114,fy);fy+=34;
  if(fy>462)break}
 // Metric tiles
 const tiles=[["PRICE",fmt(d.price),"#fff"],
  ["24H CHANGE",(d.change>0?"+":"")+(d.change||0).toFixed(2)+"%",(d.change||0)>=0?"#8bd450":"#ff8a8a"],
  ["MARKET CAP",fmt(d.mcap),"#fff"],["24H VOLUME",fmt(d.vol),"#fff"]];
 const tw=262,th=80,ty=470;
 tiles.forEach(([label,val,col],i)=>{const tx=72+i*(tw+18);
  rr(x,tx,ty,tw,th,20);x.fillStyle="rgba(255,255,255,0.065)";x.fill();
  x.strokeStyle="rgba(255,255,255,0.16)";x.lineWidth=1.3;x.stroke();
  const tg=x.createLinearGradient(tx,0,tx+tw,0);tg.addColorStop(0,"rgba(255,255,255,0)");tg.addColorStop(0.5,"rgba(255,255,255,0.4)");tg.addColorStop(1,"rgba(255,255,255,0)");
  x.fillStyle=tg;rr(x,tx+24,ty+1.5,tw-48,2.5,1.5);x.fill();
  x.font="700 18px Arial, sans-serif";x.fillStyle="rgba(230,242,232,0.55)";x.fillText(label,tx+24,ty+30);
  x.font="800 34px Arial, sans-serif";x.fillStyle=col;x.fillText(val,tx+24,ty+64)});
 // Footer attribution
 x.font="600 20px Arial, sans-serif";x.fillStyle="rgba(230,242,232,0.6)";x.textAlign="center";
 x.fillText("Data provided by CoinGecko  •  Not financial advice  •  exelmiaw.github.io/solscan-score",600,580);
 x.textAlign="left";
 const a=document.createElement("a");a.download="solscan-score-"+String(d.symbol||"token").toLowerCase()+".png";a.href=c.toDataURL("image/png");a.click();
 $("status").textContent="Share card downloaded.";
};
run();

// Theme toggle: default rich-black dark, persisted choice
(function(){
 const btn=document.getElementById("themeToggle");
 function paint(){const t=document.documentElement.dataset.theme||"dark";btn.querySelector(".tt-icon").textContent=t==="dark"?"☀":"☾";btn.querySelector(".tt-label").textContent=t==="dark"?"Light":"Dark";btn.setAttribute("aria-pressed",t==="light")}
 btn.onclick=()=>{const next=document.documentElement.dataset.theme==="light"?"dark":"light";document.documentElement.dataset.theme=next;try{localStorage.setItem("solscan-theme",next)}catch(e){}paint()};
 paint();
})();
