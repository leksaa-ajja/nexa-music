/** Era ! partner directory and event scheduler. */
import { ApplicationCommandOptionType } from "discord.js";
import { db } from "@/storage/db";
import { panelReply } from "@/utils/discord";
import type { SlashCommand } from "@/types";
const DEV=process.env.DEVELOPMENT_GUILD_ID??"1575257969854119936";
const command:SlashCommand={
 name:"communityadmin",description:"Manage Era ! partners and development-community events.",category:"developer",developerOnly:true,guildOnly:true,
 options:[
  {name:"action",description:"Choose a community operation",type:ApplicationCommandOptionType.String,required:true,choices:[
   {name:"Add partner",value:"partner-add"},{name:"List partners",value:"partner-list"},{name:"Remove partner",value:"partner-remove"},
   {name:"Create event",value:"event-create"},{name:"List events",value:"event-list"},{name:"Cancel event",value:"event-cancel"}]},
  {name:"name",description:"Partner name or event title",type:ApplicationCommandOptionType.String,required:false,max_length:100},
  {name:"url",description:"Partner HTTPS website or invite URL",type:ApplicationCommandOptionType.String,required:false,max_length:300},
  {name:"details",description:"Event description",type:ApplicationCommandOptionType.String,required:false,max_length:800},
  {name:"when",description:"Future event date/time in ISO format",type:ApplicationCommandOptionType.String,required:false,max_length:40},
  {name:"id",description:"Partner or event record ID",type:ApplicationCommandOptionType.Integer,required:false,min_value:1}
 ],
 async run(_client,interaction){
  if(!interaction.guild||interaction.guildId!==DEV){await interaction.reply(panelReply({ephemeral:true,panel:{title:"Development server only",description:"Community administration is restricted to the Era ! development server."}}));return;}
  const action=interaction.options.getString("action",true),name=interaction.options.getString("name")?.trim()??"",url=interaction.options.getString("url")?.trim()??"",details=interaction.options.getString("details")?.trim()??"",when=interaction.options.getString("when")?.trim()??"",id=interaction.options.getInteger("id"),gid=interaction.guild.id,now=Date.now();
  if(action==="partner-add"){
   let parsed:URL;try{parsed=new URL(url);}catch{await interaction.reply(panelReply({ephemeral:true,panel:{title:"Valid HTTPS URL required",description:"Provide a partner name and HTTPS URL."}}));return;}
   if(!name||parsed.protocol!=="https:"){await interaction.reply(panelReply({ephemeral:true,panel:{title:"Partner details required",description:"Provide a name and HTTPS website or invite URL."}}));return;}
   db.run("INSERT INTO era_partners(guild_id,name,url,added_by,created_at) VALUES(?,?,?,?,?)",[gid,name,parsed.toString(),interaction.user.id,now]);
   const rec=db.get<{id:number}>("SELECT last_insert_rowid() AS id");
   db.run("INSERT INTO era_ops_events(guild_id,actor_id,event_type,details,created_at) VALUES(?,?,'partner-added',?,?)",[gid,interaction.user.id,"Partner #"+rec?.id+": "+name,now]);
   await interaction.reply(panelReply({ephemeral:true,panel:{title:"Partner added",description:"**"+name+"** saved to the persistent directory.",lines:["Record: #"+rec?.id,"Link: "+parsed.toString()]}}));return;
  }
  if(action==="partner-remove"){
   if(!id){await interaction.reply(panelReply({ephemeral:true,panel:{title:"Partner ID required",description:"Provide the partner record ID."}}));return;}
   const n=db.run("DELETE FROM era_partners WHERE guild_id=? AND id=?",[gid,id]);if(!n){await interaction.reply(panelReply({ephemeral:true,panel:{title:"Partner not found",description:"No partner record with that ID exists."}}));return;}
   db.run("INSERT INTO era_ops_events(guild_id,actor_id,event_type,details,created_at) VALUES(?,?,'partner-removed',?,?)",[gid,interaction.user.id,"Removed partner #"+id,now]);
   await interaction.reply(panelReply({ephemeral:true,panel:{title:"Partner removed",description:"Partner record #"+id+" was removed."}}));return;
  }
  if(action==="partner-list"){
   const rows=db.all<{id:number;name:string;url:string;created_at:number}>("SELECT id,name,url,created_at FROM era_partners WHERE guild_id=? ORDER BY created_at DESC LIMIT 15",[gid]);
   await interaction.reply(panelReply({ephemeral:true,panel:{eyebrow:"ERA ! / COMMUNITY",title:"Partner Directory",lines:rows.length?rows.map(p=>"**#"+p.id+" • "+p.name+"**\\n"+p.url+" • Added <t:"+Math.floor(p.created_at/1000)+":R>"):["No partners saved yet."]}}));return;
  }
  if(action==="event-create"){
   const start=Date.parse(when);if(!name||!details||!Number.isFinite(start)||start<=now){await interaction.reply(panelReply({ephemeral:true,panel:{title:"Event details required",description:"Provide title, description and a future ISO date/time, e.g. 2027-01-10T18:00:00Z."}}));return;}
   db.run("INSERT INTO era_events(guild_id,title,details,starts_at,created_by,status,created_at) VALUES(?,?,?,?,?,'scheduled',?)",[gid,name,details,start,interaction.user.id,now]);
   const rec=db.get<{id:number}>("SELECT last_insert_rowid() AS id");
   db.run("INSERT INTO era_ops_events(guild_id,actor_id,event_type,details,created_at) VALUES(?,?,'event-created',?,?)",[gid,interaction.user.id,"Event #"+rec?.id+": "+name,now]);
   await interaction.reply(panelReply({ephemeral:true,panel:{title:"Event scheduled",description:"**"+name+"** saved as event #"+rec?.id+".",lines:["Starts: <t:"+Math.floor(start/1000)+":F>",details]}}));return;
  }
  if(action==="event-cancel"){
   if(!id){await interaction.reply(panelReply({ephemeral:true,panel:{title:"Event ID required",description:"Provide the event ID."}}));return;}
   const n=db.run("UPDATE era_events SET status='cancelled' WHERE guild_id=? AND id=? AND status='scheduled'",[gid,id]);if(!n){await interaction.reply(panelReply({ephemeral:true,panel:{title:"Scheduled event not found",description:"No scheduled event with that ID exists."}}));return;}
   db.run("INSERT INTO era_ops_events(guild_id,actor_id,event_type,details,created_at) VALUES(?,?,'event-cancelled',?,?)",[gid,interaction.user.id,"Cancelled event #"+id,now]);
   await interaction.reply(panelReply({ephemeral:true,panel:{title:"Event cancelled",description:"Event #"+id+" marked cancelled."}}));return;
  }
  const events=db.all<{id:number;title:string;details:string;starts_at:number;status:string}>("SELECT id,title,details,starts_at,status FROM era_events WHERE guild_id=? ORDER BY starts_at ASC LIMIT 15",[gid]);
  await interaction.reply(panelReply({ephemeral:true,panel:{eyebrow:"ERA ! / COMMUNITY",title:"Event Schedule",lines:events.length?events.map(e=>"**#"+e.id+" • "+e.title+"** — "+e.status.toUpperCase()+"\\n<t:"+Math.floor(e.starts_at/1000)+":F>\\n"+e.details):["No events scheduled."]}}));
 }
};
export default command;
