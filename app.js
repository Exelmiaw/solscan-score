const $=id=>document.getElementById(id);
const SAMPLES={
"EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v":{name:"USD Coin",symbol:"usdc",img:"assets/usdc.png",price:1,change:0.01,mcap:7.8e10,vol:9.5e9,fdv:7.8e10,spark:[1,1,1.001,.999,1,1,1]},
"So11111111111111111111111111111111111111112":{name:"Solana",symbol:"sol",img:"assets/sol.png",price:182,change:2.4,mcap:9.8e10,vol:4.2e9,fdv:1.05e11,spark:[165,170,168,175,179,176,182]},
"DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263":{name:"Bonk",symbol:"bonk",img:"assets/bonk.png",price:0.000018,change:-6.2,mcap:1.4e9,vol:1.8e8,fdv:1.55e9,spark:[.000022,.000021,.000023,.00002,.000019,.000019,.000018]},
"sample-risky":{name:"Risky Sample Token",symbol:"risk",img:"assets/risky.png",price:0.0042,change:-38,mcap:420000,vol:3100,fdv:9200000,spark:[.009,.008,.0075,.006,.005,.0046,.0042]}
};
let current=null;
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
 $("result").hidden=false;$("coinImg").src=d.img||"assets/risky.png";$("name").textContent=d.name;$("symbol").textContent="$"+d.symbol+" • "+mint.slice(0,6)+"…";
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
$("download").onclick=()=>{
 const c=document.createElement("canvas");c.width=1200;c.height=630;const x=c.getContext("2d");
 x.fillStyle="#07120c";x.fillRect(0,0,1200,630);x.fillStyle="#8bd450";x.font="900 54px Arial";x.fillText("SolScan Score",60,90);
 x.fillStyle="#fff";x.font="700 64px Arial";x.fillText(current.d.name+" $"+current.d.symbol.toUpperCase(),60,190);
 x.fillStyle="#8bd450";x.font="900 150px Arial";x.fillText(current.s.total+"/100",60,370);
 x.fillStyle="#c8e6d0";x.font="34px Arial";x.fillText(current.s.flags[0].slice(0,58),60,470);
 x.font="26px Arial";x.fillText("Data provided by CoinGecko • Not financial advice",60,560);
 const a=document.createElement("a");a.download="solscan-score.png";a.href=c.toDataURL("image/png");a.click();
};
run();

// Theme toggle: default rich-black dark, persisted choice
(function(){
 const btn=document.getElementById("themeToggle");
 function paint(){const t=document.documentElement.dataset.theme||"dark";btn.querySelector(".tt-icon").textContent=t==="dark"?"☀":"☾";btn.querySelector(".tt-label").textContent=t==="dark"?"Light":"Dark";btn.setAttribute("aria-pressed",t==="light")}
 btn.onclick=()=>{const next=document.documentElement.dataset.theme==="light"?"dark":"light";document.documentElement.dataset.theme=next;try{localStorage.setItem("solscan-theme",next)}catch(e){}paint()};
 paint();
})();
