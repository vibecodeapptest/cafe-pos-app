
export const money=(n:number,c="INR")=>{try{return new Intl.NumberFormat("en-IN",{style:"currency",currency:c}).format(n)}catch{return c+" "+n.toFixed(2)}};
export const slugify=(s:string)=>s.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"cafe";
export const orderToken=(id:string)=>"#"+String(id||"").replace(/[^a-z0-9]/gi,"").slice(0,8).toUpperCase();
