import {solve,audit} from './engine.js';
const $=i=>document.getElementById(i);
const say=(el,kind,lines)=>{el.className='msg '+kind;el.textContent='';lines.forEach((t,i)=>{const p=document.createElement('p');if(i)p.textContent=t;else{const b=document.createElement('strong');b.textContent=t;p.append(b)}el.append(p)})};
const MSG={ERR_ML_01:["You missed the signing credit.","It must be taken back, because the customer left before day 180.","Take the credit off after the ending fee."],ERR_ML_02:["Your steps are in the wrong order.","You took off the signing credit before working out the 20% fee.","Work out the fee on the full unused amount first."],ERR_ML_03:["You taxed the wrong amount.","You worked out VAT on the full unused amount.","Add VAT only to what is left at the end."],ERR_UNCLASSIFIED:["That's not right, and it doesn't match a common mistake.","It may be a slip in the arithmetic.","Check the unused days first: 365 minus the days used."]};
const f=x=>'$'+x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),r=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
// Billing test
if($('case')){
let c,n=0;
function fresh(first){c=first?{acv:36500,days:73,credit:2500}:{acv:r(25,85)*1000,days:r(45,110),credit:r(2,6)*1000};$('case').textContent='';
 [['Yearly contract',f(c.acv)],['Days used',c.days+' of 365'],['Signing credit given',f(c.credit)]].forEach(([a,b])=>{const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=a;d.textContent=b;$('case').append(t,d)});$('ans').value='';$('out').className='msg';$('out').textContent=''}
function check(){const v=$('ans').value.replace(/[$,\s]/g,'');if(!/^\d{1,9}(\.\d+)?$/.test(v))return say($('out'),'bad',['Type an amount first, using numbers only.']);
 const k=audit(c,Math.round(parseFloat(v)*100));k==='PASS'?say($('out'),'ok',['Correct, to the cent.','You used every rule in the right order.']):say($('out'),'bad',[MSG[k][0],MSG[k][1],'Next step: '+MSG[k][2]])}
$('check').onclick=check;$('ans').onkeydown=e=>{if(e.key==='Enter')check()};$('next').onclick=()=>fresh();
$('mistake').onclick=()=>{const k=['ERR_ML_01','ERR_ML_02','ERR_ML_03'][n++%3],v=solve(c)[k]/100;$('ans').value=v.toFixed(2);check();const p=document.createElement('p');p.textContent='Someone typed '+f(v)+'. This is what they would see:';$('out').prepend(p)};fresh(true);
}

// Cost calculator: the visitor picks the share who would pay, and the result is rounded down
if($('su')){
const num=i=>{const v=$(i).value.replace(/[$,\s]/g,'');return /^\d{1,9}(\.\d{1,2})?$/.test(v)?parseFloat(v):NaN},whole=x=>x.toLocaleString('en-US'),money=x=>'$'+x.toLocaleString('en-US',{maximumFractionDigits:2,minimumFractionDigits:Number.isInteger(x)?0:2});
function cost(){const s=num('su'),d=num('fin'),pay=num('pay'),o=$('lost');
 if([s,d,pay].some(Number.isNaN)||!Number.isInteger(s)||!Number.isInteger(d))return say(o,'bad',['Fill in all three, using numbers only.']);
 if(d>s)return say(o,'bad',['More people finished than signed up.','Check the first two numbers.']);
 const stop=s-d,odds=+$('odds').value,back=Math.floor(stop/odds);
 if(!back||!pay)return say(o,'ok',['Every month, '+whole(stop)+(stop===1?' person signs up and doesn\'t finish.':' people sign up and don\'t finish.'),'That is too few to put a fair number on. A review may not pay for itself yet.']);
 say(o,'bad',['Every month, '+whole(stop)+' people sign up and don\'t finish.','If 1 in '+odds+' of them got through and paid, that is '+whole(back)+(back===1?' more customer':' more customers')+', worth '+money(back*pay)+' a month.','Kept for a year, that one month of sign-ups is worth '+money(back*pay*12)+'.','This is an estimate from your numbers, not a promise.'])}
['su','fin','pay','odds'].forEach(i=>$(i).oninput=cost);cost();
}

// Enquiry form
if($('enquiry')){
const form=$('enquiry'),note=$('sent'),EMAIL=form.dataset.email,URL_=form.dataset.url;
form.addEventListener('submit',async e=>{e.preventDefault();if(!form.reportValidity())return;
 const d=Object.fromEntries(new FormData(form));
 const body=`Name: ${d.name}\nEmail: ${d.email}\nProduct: ${d.product}\nI am: ${d.role}\n\n${d.stuck}`;
 const mail='mailto:'+EMAIL+'?subject='+encodeURIComponent('Stuck point review')+'&body='+encodeURIComponent(body);
 const byMail=t=>{say(note,'bad',[t,'Nothing has been sent yet. Email '+EMAIL+' or use the button below.']);const a=document.createElement('a');a.className='btn';a.href=mail;a.textContent='Open my email app';note.append(a)};
 if(!URL_)return byMail('Please finish by email.');
 const b=$('send');b.disabled=true;b.textContent='Sending...';
 try{const t=new AbortController(),s=setTimeout(()=>t.abort(),20000);
  const res=await fetch(URL_,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d),signal:t.signal});clearTimeout(s);
  const j=await res.json();if(!j.ok)throw new Error(j.error||'refused');
  form.reset();say(note,'ok',['Thank you. Your enquiry was received.','You will get a reply by email within two working days.'])}
 catch(x){byMail('The form could not send your message.')}
 finally{b.disabled=false;b.textContent='Send enquiry'}});
}
