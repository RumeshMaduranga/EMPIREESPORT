const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const Database = require('better-sqlite3');
const path = require('path');
const crypto = require('crypto');
const app = express();
const db = new Database(path.join(__dirname, 'empire-data.sqlite'));
const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(session({ secret: SESSION_SECRET, resave: false, saveUninitialized: false, cookie: { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', maxAge: 8 * 60 * 60 * 1000 } }));
app.use(express.static(path.join(__dirname, 'public')));

 db.exec(`CREATE TABLE IF NOT EXISTS admin (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS content (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, data TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
 CREATE TABLE IF NOT EXISTS registrations (id INTEGER PRIMARY KEY AUTOINCREMENT, data TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
 CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);`);

const seed = {
 events: [
  {name:'Blood Strike Inter-Clan Championship',type:'SQUAD · BATTLE ROYALE',status:'REGISTRATION OPEN',prize:'LKR 10,000',desc:'Bring your strongest squad and compete against the best clans.'},
  {name:'Empire Solo Showdown',type:'SOLO · ELIMINATION',status:'UPCOMING',prize:'LKR 5,000',desc:'A test of individual skill, smart decisions, and consistency.'},
  {name:'Empire Community Cup',type:'COMMUNITY · OPEN',status:'UPCOMING',prize:'LKR 3,000',desc:'A community event for rising players and new challengers.'}],
 teams:[{name:'DON EMPIRE',role:'FOUNDING CLAN',initial:'DE'},{name:'EMPIRE ELITE',role:'COMPETITIVE ROSTER',initial:'EE'},{name:'EMPIRE ACADEMY',role:'DEVELOPMENT SQUAD',initial:'EA'}],
 ranks:[{team:'DON EMPIRE',matches:5,wins:4,points:420},{team:'SHADOW UNIT',matches:5,wins:3,points:360},{team:'NOVA SQUAD',matches:5,wins:3,points:315},{team:'VORTEX',matches:5,wins:2,points:280}],
 news:[{category:'ANNOUNCEMENT',title:'Welcome to EMPIRE ESPORT',body:'Our official esports hub is here. Follow this page for tournaments, results, and community news.'},{category:'TOURNAMENTS',title:'New competitions are coming',body:'Keep your squad ready. Tournament details and registration announcements will be published here.'},{category:'COMMUNITY',title:'Build your legacy with us',body:'Meet players, represent your team, and become part of the EMPIRE ESPORT community.'}],
 matches: []
};
const count = db.prepare('SELECT COUNT(*) n FROM content WHERE kind=?');
for (const [kind, rows] of Object.entries(seed)) if (!count.get(kind).n) { const ins=db.prepare('INSERT INTO content(kind,data) VALUES(?,?)'); rows.forEach(x=>ins.run(kind,JSON.stringify(x))); }
const adminExists = () => !!db.prepare('SELECT id FROM admin LIMIT 1').get();
const requireAdmin = (req,res,next) => req.session.admin ? next() : res.status(401).json({error:'Please log in as admin.'});
const validKinds = new Set(['events','teams','players','ranks','news','matches']);
const clean = (v,max=300) => String(v ?? '').trim().slice(0,max);

app.get('/api/status',(req,res)=>res.json({setupRequired:!adminExists(),loggedIn:!!req.session.admin}));
app.post('/api/setup',rateLimit({windowMs:15*60*1000,max:5}),async(req,res)=>{
 if(adminExists()) return res.status(403).json({error:'Admin setup has already been completed.'});
 const username=clean(req.body.username,32), password=String(req.body.password||'');
 if(!/^[a-zA-Z0-9_.-]{4,32}$/.test(username)||password.length<12) return res.status(400).json({error:'Use a 4–32 character username and a password with at least 12 characters.'});
 const hash=await bcrypt.hash(password,12); db.prepare('INSERT INTO admin(username,password_hash) VALUES(?,?)').run(username,hash); req.session.admin=username; res.json({ok:true});
});
app.post('/api/login',rateLimit({windowMs:15*60*1000,max:8}),async(req,res)=>{
 const username=clean(req.body.username,32), password=String(req.body.password||''); const user=db.prepare('SELECT * FROM admin WHERE username=?').get(username);
 if(!user || !(await bcrypt.compare(password,user.password_hash))) return res.status(401).json({error:'Username or password is incorrect.'});
 req.session.regenerate(err=>{if(err)return res.status(500).json({error:'Could not start session.'});req.session.admin=username;res.json({ok:true});});
});
app.post('/api/logout',(req,res)=>req.session.destroy(()=>res.json({ok:true})));
app.get('/api/public',(req,res)=>{
 const all={}; for(const k of validKinds) all[k]=db.prepare('SELECT id,data FROM content WHERE kind=? ORDER BY id DESC').all(k).map(r=>({id:r.id,...JSON.parse(r.data)}));
 all.events.reverse(); all.teams.reverse(); all.news.reverse(); all.matches.reverse();
 all.prizePool=db.prepare("SELECT value FROM settings WHERE key='prizePool'").get()?.value || 'Compete for glory and prizes.';
 res.json(all);
});
app.post('/api/register',rateLimit({windowMs:60*60*1000,max:8}),(req,res)=>{
 const team=clean(req.body.team,60), captain=clean(req.body.captain,60), event=clean(req.body.event,100), contact=clean(req.body.contact,100);
 if(!team||!captain||!event||!contact) return res.status(400).json({error:'Please complete every field.'});
 db.prepare('INSERT INTO registrations(data) VALUES(?)').run(JSON.stringify({team,captain,event,contact})); res.json({ok:true});
});
app.get('/api/admin/registrations',requireAdmin,(req,res)=>res.json(db.prepare('SELECT id,data,created_at FROM registrations ORDER BY id DESC').all().map(r=>({id:r.id,...JSON.parse(r.data),createdAt:r.created_at}))));
app.get('/api/admin/content/:kind',requireAdmin,(req,res)=>{const k=req.params.kind;if(!validKinds.has(k))return res.sendStatus(404);res.json(db.prepare('SELECT id,data FROM content WHERE kind=? ORDER BY id DESC').all(k).map(r=>({id:r.id,...JSON.parse(r.data)})));});
app.post('/api/admin/content/:kind',requireAdmin,(req,res)=>{const k=req.params.kind;if(!validKinds.has(k))return res.sendStatus(404);const data=req.body||{};if(!Object.values(data).some(v=>String(v).trim()))return res.status(400).json({error:'Enter some details first.'});const info=db.prepare('INSERT INTO content(kind,data) VALUES(?,?)').run(k,JSON.stringify(data));res.json({ok:true,id:info.lastInsertRowid});});
app.put('/api/admin/content/:kind/:id',requireAdmin,(req,res)=>{const k=req.params.kind,id=Number(req.params.id);if(!validKinds.has(k)||!Number.isInteger(id))return res.sendStatus(404);const info=db.prepare('UPDATE content SET data=? WHERE kind=? AND id=?').run(JSON.stringify(req.body||{}),k,id);res.json({ok:info.changes>0});});
app.delete('/api/admin/content/:kind/:id',requireAdmin,(req,res)=>{const k=req.params.kind,id=Number(req.params.id);if(!validKinds.has(k)||!Number.isInteger(id))return res.sendStatus(404);db.prepare('DELETE FROM content WHERE kind=? AND id=?').run(k,id);res.json({ok:true});});
app.put('/api/admin/settings/:key',requireAdmin,(req,res)=>{const key=clean(req.params.key,40),value=clean(req.body.value,300);db.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key,value);res.json({ok:true});});
app.delete('/api/admin/registrations/:id',requireAdmin,(req,res)=>{db.prepare('DELETE FROM registrations WHERE id=?').run(Number(req.params.id));res.json({ok:true});});
app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'public','index.html')));
app.listen(PORT,()=>console.log(`EMPIRE ESPORT running at http://localhost:${PORT}`));
