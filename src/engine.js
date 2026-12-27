// Browser copy of engine/calculator.py. Amounts are whole cents.
const div=(a,b)=>Math.floor((2*a+b)/(2*b));
export function solve(c){const u=div(c.acv*100*(365-c.days),365),fee=div(u*20,100),d=c.credit*100,claw=c.days<180?d:0,m=x=>Math.max(0,x),tax=x=>x+div(x*15,100);
const pre=m(u-fee-claw),a=m(u-fee),b0=m(u-d),b=m(b0-div(b0*20,100));
return{truth:tax(pre),ERR_ML_01:tax(a),ERR_ML_02:tax(b),ERR_ML_03:pre+div(u*15,100)}}
export function audit(c,cents){const s=solve(c);if(Math.abs(cents-s.truth)<=5)return"PASS";for(const k of["ERR_ML_01","ERR_ML_02","ERR_ML_03"])if(Math.abs(cents-s[k])<=5)return k;return"ERR_UNCLASSIFIED"}
