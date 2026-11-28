// Smoke test: walks through setup on phone, desktop, reduced motion and dark mode,
// screenshots the Find matches transition, and checks for errors and sideways scroll.
// Run: npm i playwright && node tests/smoke.js
const {chromium,devices}=require('playwright');
const dir=__dirname+'/screens/';require('fs').mkdirSync(dir,{recursive:true});
(async()=>{const b=await chromium.launch();
for (const [n,opts] of [['m',{...devices['iPhone 13'],colorScheme:'light'}],['d',{viewport:{width:1280,height:800}}],['r',{...devices['iPhone 13'],reducedMotion:'reduce'}],['k',{viewport:{width:1280,height:800},colorScheme:'dark'}]]){
const ctx=await b.newContext(opts);const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));
await p.waitForTimeout(400);
const sh=x=>p.screenshot({path:dir+n+'-'+x+'.png'});
await sh('0');
await p.click('#go'); await p.fill('#search','millen'); await p.click('#opts .row'); await p.waitForTimeout(350);
await sh('1');
await p.click('#opts .row >> text=Welding Technology'); await p.waitForTimeout(350);
await p.click('#opts .row'); await p.waitForTimeout(350);
await p.click('#opts .row'); await p.waitForTimeout(350);
await p.click('#opts .row >> text=From home'); await p.waitForTimeout(300);
await p.fill('#addr','15020 W Indian School Rd, Goodyear'); await p.waitForTimeout(200);
await p.click('#next'); await p.waitForTimeout(350);
await p.click('#opts .row'); await p.waitForTimeout(350);
await p.fill('#pname','Kavin Parent'); await p.fill('#pkid','Sam'); await p.selectOption('#pmake','Toyota'); await p.fill('#pmodel','Sienna');
console.log(n,'btn:',await p.textContent('#next'));
await p.click('#next');
if(n!=='r'){await p.waitForTimeout(420); await sh('t1'); await p.waitForTimeout(300); await sh('t2');}
await p.waitForTimeout(1500); await sh('2');
console.log(n,'overlay gone:',await p.$('.zt')===null,'rows:',(await p.$$('.fam')).length);
await p.click('#tc'); await p.waitForTimeout(300); await p.click('a.logo'); await p.waitForTimeout(500);
console.log(n,'after logo tab:',await p.getAttribute('#tm','aria-selected'));
console.log(n,errs,await p.evaluate(()=>document.documentElement.scrollWidth+' '+innerWidth));await ctx.close()}
await b.close()})();
