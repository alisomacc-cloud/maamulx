import { create } from "zustand";
import { supabase } from "./supabase";


interface AuthState {
  user:any;
  session:any;
  profile:any;
  loading:boolean;
  initialize:()=>Promise<void>;
  signOut:()=>Promise<void>;
}


export const useAuthStore = create<AuthState>((set)=>({

user:null,
session:null,
profile:null,
loading:true,


initialize:async()=>{

const {
 data:{session}
}=await supabase.auth.getSession();


let profile=null;


if(session?.user){

const {data}=await supabase
.from("users")
.select(`
 *,
 roles(name)
`)
.eq("id",session.user.id)
.single();


profile=data;

}


set({
 session,
 user:session?.user ?? null,
 profile,
 loading:false
});


supabase.auth.onAuthStateChange(
async(_event,session)=>{

let profile=null;


if(session?.user){

const {data}=await supabase
.from("users")
.select(`
 *,
 roles(name)
`)
.eq("id",session.user.id)
.single();


profile=data;

}


set({
session,
user:session?.user ?? null,
profile,
loading:false
});

});


},


signOut:async()=>{
await supabase.auth.signOut();

set({
user:null,
session:null,
profile:null
});

}

}));