import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
export async function getOwnerCafe(){
 const s=await createClient();const{data:{user}}=await s.auth.getUser();
 if(!user)return{s,user:null,cafe:null,cafes:[] as any[]};
 const{data:cafes}=await s.from("cafes").select("*").eq("owner_id",user.id).order("created_at");
 const sel=(await cookies()).get("selected_cafe")?.value;
 const cafe=sel==="new"?null:((cafes||[]).find((c:any)=>c.id===sel)||(cafes||[])[0]||null);
 return{s,user,cafe,cafes:cafes||[]};
}
