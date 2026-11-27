const defaults={
 events:[
  {name:"Blood Strike Inter-Clan Championship",type:"SQUAD · BATTLE ROYALE",status:"REGISTRATION OPEN",prize:"LKR 10,000",desc:"Bring your strongest squad and compete against the best clans."},
  {name:"Empire Solo Showdown",type:"SOLO · ELIMINATION",status:"UPCOMING",prize:"LKR 5,000",desc:"A test of individual skill, smart decisions, and consistency."},
  {name:"Empire Community Cup",type:"COMMUNITY · OPEN",status:"UPCOMING",prize:"LKR 3,000",desc:"A community event for rising players and new challengers."}],
 teams:[{name:"DON EMPIRE",role:"FOUNDING CLAN",initial:"DE"},{name:"EMPIRE ELITE",role:"COMPETITIVE ROSTER",initial:"EE"},{name:"EMPIRE ACADEMY",role:"DEVELOPMENT SQUAD",initial:"EA"}],
 ranks:[{team:"DON EMPIRE",matches:5,wins:4,points:420},{team:"SHADOW UNIT",matches:5,wins:3,points:360},{team:"NOVA SQUAD",matches:5,wins:3,points:315},{team:"VORTEX",matches:5,wins:2,points:280}],
 news:[{category:"ANNOUNCEMENT",title:"Welcome to EMPIRE ESPORT",body:"Our official esports hub is here. Follow this page for tournaments, results, and community news."},{category:"TOURNAMENTS",title:"New competitions are coming",body:"Keep your squad ready. Tournament details and registration announcements will be published here."},{category:"COMMUNITY",title:"Build your legacy with us",body:"Meet players, represent your team, and become part of the EMPIRE ESPORT community."}],
 regs:[]
};
function read(k){try{return JSON.parse(localStorage.getItem("empire_"+k))??structuredClone(defaults[k])}catch{return structuredClone(defaults[k])}}
function write(k,v){localStorage.setItem("empire_"+k,JSON.stringify(v))}
let events=read("events"),teams=read("teams"),ranks=read("ranks"),news=read("news"),regs=read("regs");
const $=s=>document.querySelector(s);
function safe(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(){
 $("#eventsGrid").innerHTML=events.map((e,i)=>`<article class="event"><div class="event-top"><span class="tag">${safe(e.status)}</span><span class="hint">0${i+1}</span></div><h3>${safe(e.name)}</h3><p>${safe(e.desc)}</p><div class="meta"><span>${safe(e.type)}</span><b>${safe(e.prize)}</b></div><a class="text-link" href="#events" data-interest>REGISTER INTEREST ↗</a></article>`).join("");
 $("#rankBody").innerHTML=[...ranks].sort((a,b)=>b.points-a.points).map((r,i)=>`<tr><td>${String(i+1).padStart(2,"0")}</td><td>${safe(r.team)}</td><td>${r.matches}</td><td>${r.wins}</td><td>${r.points}</td></tr>`).join("");
 $("#teamsGrid").innerHTML=teams.map(t=>`<article class="team"><div class="avatar">${safe(t.initial)}</div><h3>${safe(t.name)}</h3><div class="role">${safe(t.role)}</div><p>Official EMPIRE ESPORT roster</p></article>`).join("");
 $("#newsGrid").innerHTML=news.slice(0,6).map(n=>`<article class="news"><span class="category">${safe(n.category)}</span><h3>${safe(n.title)}</h3><p>${safe(n.body)}</p></article>`).join("");
 $("#eventCount").textContent=String(events.length).padStart(2,"0");$("#teamCount").textContent=String(teams.length).padStart(2,"0");
 $("#regList").innerHTML=regs.length?regs.map(r=>`<article><strong>${safe(r.team)}</strong> — ${safe(r.event)}<br>${safe(r.captain)} · ${safe(r.contact)}</article>`).join(""):"<p class='hint'>No registrations yet.</p>";
}
function toast(s){let t=$("#toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
$("#year").textContent=new Date().getFullYear();render();
$("#menu").onclick=()=>$("#nav").classList.toggle("open");$("#nav").querySelectorAll("a").forEach(a=>a.onclick=()=>$("#nav").classList.remove("open"));
$("#adminOpen").onclick=()=>{$("#overlay").classList.add("open");$("#overlay").setAttribute("aria-hidden","false")};
$("#close").onclick=()=>{$("#overlay").classList.remove("open");$("#overlay").setAttribute("aria-hidden","true")};
$("#overlay").onclick=e=>{if(e.target.id==="overlay")$("#close").click()};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));document.querySelectorAll(".tabpage").forEach(x=>x.classList.add("hide"));b.classList.add("active");$("#"+b.dataset.tab).classList.remove("hide")});
$("#regForm").onsubmit=e=>{e.preventDefault();regs.push(Object.fromEntries(new FormData(e.target)));write("regs",regs);render();e.target.reset();toast("Registration saved in this browser.")};
$("#resultForm").onsubmit=e=>{e.preventDefault();let d=Object.fromEntries(new FormData(e.target));let old=ranks.find(x=>x.team.toLowerCase()===d.team.toLowerCase());if(old){old.matches=+d.matches;old.wins=+d.wins;old.points=+d.points}else ranks.push({team:d.team,matches:+d.matches,wins:+d.wins,points:+d.points});write("ranks",ranks);render();e.target.reset();toast("Leaderboard updated.")};
$("#newsForm").onsubmit=e=>{e.preventDefault();news.unshift(Object.fromEntries(new FormData(e.target)));write("news",news);render();e.target.reset();toast("News published on this browser.")};
