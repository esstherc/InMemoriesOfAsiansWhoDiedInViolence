"use strict";
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
let lang = navigator.language.startsWith("zh") ? "zh" : "en";
const t = (zh,en) => lang === "zh" ? zh : en;
let state, form, tab = 0, dirty = false, busy = false;
const today = new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
const pair = () => ({zh:"",en:""});
const modal = $("dialog");
async function api(path, body) {
  const r = await fetch(path, body ? {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...body,lang})} : {});
  const data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data;
}
function status(){
  $("#status").textContent = dirty ? t("尚未保存","Unsaved changes") : t("仅本地","Local only");
}
function changed(){ dirty = true; status(); }
function discard(){return !dirty || confirm(t("放弃尚未保存的修改？","Discard unsaved changes?"))}
window.onbeforeunload = e => { if (dirty) {e.preventDefault();e.returnValue=""} };
function nextId(year){
  let n=0;
  for (const p of state.people) if (p.id.startsWith(year+"-") && /^\d+$/.test(p.id.slice(5))) n=Math.max(n,Number(p.id.slice(5)));
  return year+"-"+String(n+1).padStart(3,"0");
}
function profileVersion(id){
  const p=state.people.find(v=>v.id===id);
  if(!p)return null;
  return JSON.stringify([p,state.aliases[id],state.passages[id],state.geo.dots[id],
    p.media.map(m=>state.headlines.includes(m.url))]);
}
function select(id){
  if (!discard()) return;
  const year = Number(today.slice(0,4));
  const person = id ? structuredClone(state.people.find(p=>p.id===id)) : {
    id:nextId(year), sex:"", name:"", age:"", age_zh:null, heritage:"", year, place:"",
    incident:"", died:"", how:pair(), life:pair(), what:pair(), caseStatus:"active", caseSummary:pair(), updates:[], media:[],
    photo:null, photos:[], ready:true, last_checked:today, archive:null
  };
  form = {person,original:id||null,revision:state.revision,base:profileVersion(id),generated:state.generated,
    aliases:[...(state.aliases[id]||[])],parts:structuredClone(state.passages[id]||{zh:[],en:[]}),
    fold:person.media.filter(m=>state.headlines.includes(m.url)).map(m=>m.url),point:null,images:{}};
  tab=0; dirty=false; render();
}
function list(){
  const q=$("#query").value.trim().toLowerCase();
  $("#list").innerHTML=state.people.filter(p=>[p.id,p.name,p.place,...(state.aliases[p.id]||[])].join(" ").toLowerCase().includes(q))
    .map(p=>'<button data-person="'+esc(p.id)+'" class="'+(form.original===p.id?"active":"")+'">'+esc(p.name)+'<small>'+esc(p.year+" · "+p.place)+'</small></button>').join("");
}
function render(){
  document.documentElement.lang=lang==="zh"?"zh-Hans":"en";
  for(const [id,zh,en] of [["brand","纪念录","Memorial Editor"],["lang","English","中文"],["add","＋ 新增人物","＋ New profile"],
    ["export","导出草稿","Export draft"],["import","导入草稿","Import draft"],["check","检查","Check"],["preview","预览","Preview"],["save","保存到本地","Save locally"]])
    $("#"+id).textContent=t(zh,en);
  $("#query").placeholder=t("搜索姓名、别名、地点或编号","Name, alias, place or ID");
  $("#close").ariaLabel=t("关闭","Close");
  status(); list(); panel();
}
function get(path){ return path ? path.split(".").reduce((o,k)=>o?.[k],form) : form }
function field(path,label,type="text",wide=false,attrs=""){
  const v=get(path), data=' data-path="'+path+'" '+attrs;
  let html;
  if(Array.isArray(type)) html='<select'+data+'>'+type.map(item=>{
    const [value,text]=typeof item==="string"?[item,item]:item;
    return '<option value="'+esc(value)+'"'+(value===v?' selected':'')+'>'+esc(text)+'</option>';
  }).join("")+'</select>';
  else if(type==="area") html='<textarea'+data+'>'+esc(v)+'</textarea>';
  else if(type==="checkbox") html='<input type="checkbox"'+data+(v?' checked':'')+'>';
  else html='<input type="'+type+'"'+data+' value="'+esc(v)+'">';
  return '<label class="'+(wide?'wide':'')+'">'+(type==="checkbox"?html+" "+label:label+html)+'</label>';
}
const btn=(act,text,i="")=>'<button data-act="'+act+'" data-i="'+i+'">'+esc(text)+'</button>';
const grid=s=>'<div class="grid">'+s+'</div>';
const hint=s=>'<p>'+esc(s)+'</p>';
const bilingual=(path,label)=>grid(["zh","en"].map(l=>field(path+"."+l,label+(l==="zh"?" · 中文":" · English"),"area")).join(""));
function basics(){
  const p=form.person;
  return grid(
    field("person.name",t("姓名","Name"))+field("person.id",t("编号","ID"),"text",false,form.original||form.person.photos.length?"readonly":"")+
    field("person.place",t("城市及州","City and state"),"text",false,'list="cities" placeholder="San Francisco, CA"')+
    field("person.year",t("名单年份","Listing year"),"number")+
    field("person.incident",t("事发日期","Incident date"),"date")+
    field("person.died",t("离世日期（可只填年月）","Death date (month accepted)"),"text",false,'placeholder="YYYY-MM-DD / YYYY-MM"')+
    field("person.age",t("年龄","Age"))+field("person.age_zh",t("年龄中文补充","Age in Chinese (optional)"))+
    field("person.sex",t("性别","Sex"),[["",t("未注明","Unspecified")],["F",t("女","Female")],["M",t("男","Male")]])+
    field("person.heritage",t("族裔背景","Heritage"))+
    field("person.last_checked",t("上次人工核查","Last reviewed"),"date")+field("generated",t("全站资料截至日期","Dataset as of"),"date")
  )+'<datalist id="cities">'+[...new Set(state.people.map(v=>v.place))].map(s=>'<option value="'+esc(s)+'">').join("")+'</datalist>'+
    '<h3>'+t("检索别名","Search aliases")+'</h3>'+
    hint(t("每行一个。仅修改时更新 Agent 配置。请勿填写私人信息。","One per line. Only changes update the agent config. Use public names only."))+
    '<textarea id="aliases">'+esc(form.aliases.join("\n"))+'</textarea>'+
    hint(t("保存会直接写入本地网站。未核实的资料请导出草稿。","Saving changes the local site. Export unfinished work as a draft."))+
    (p.ready===false?hint(t("这条资料的 ready 为 false，仍可能公开显示。","This profile can appear publicly even with ready set to false.")):"")+
    (form.original?btn("delete",t("删除此人物…","Delete profile…")):"");
}
function story(){
  return bilingual("person.how",t("首页摘要","Homepage summary"))+
    '<h3>'+t("人物生平","Life")+'</h3>'+bilingual("person.life",t("生平","Biography"))+
    '<h3>'+t("案件经过","Incident")+'</h3>'+hint(t("在下方选中文字后点击标记。中英文分别设置，修改原句后请重新标记。","Select a passage and mark it in each language. Reselect any passage you rewrite."))+
    ["zh","en"].map(l=>field("person.what."+l,l==="zh"?"中文":"English","area")+btn("mark",t("折叠选中文字","Fold selection"),l)+
      form.parts[l].map((s,i)=>'<p>'+btn("unmark",t("取消折叠","Unfold"),l+i)+" "+esc(s)+'</p>').join("")).join("<br>")+
    '<h3>'+t("档案补充说明（选填）","Archive note (optional)")+'</h3>'+bilingual("person.archive",t("说明","Note"));
}
function actions(i,n){
  return '<div class="row wide">'+(i?btn("up","↑",i):"")+(i<n-1?btn("down","↓",i):"")+btn("remove",t("移除","Remove"),i)+'</div>';
}
const kinds = () => [["local_news",t("其他地方媒体","Other local news")],["local_tv",t("地方电视台","Local TV")],["national",t("全国性媒体","National")],["community",t("亚裔社群媒体","Asian community media")],["official",t("官方","Official")],["aggregator",t("聚合平台","Aggregator")],["other",t("其他","Other")]];
const collection=(index=tab)=>["","","updates","media","photos","","support"][index];
function caseOptions(key, empty){
  return [["",empty],...Object.entries(window.CaseLabels[key]).map(([code,labels])=>[code,t(...labels)])];
}
const mainStages="incident investigation arrest charges arraignment pretrial trial guilty verdict sentence appeal retrial closure".split(" ");
function stageChoice(i){
  const path="person.updates."+i+".stage", value=get(path), custom=value && typeof value==="object";
  const labels=window.CaseLabels.stage;
  const title=t("时间线类别","Timeline category"), empty=t("未分类","Unclassified");
  const options=codes=>codes.map(c=>'<option value="'+c+'"'+(value===c?' selected':'')+'>'+esc(t(...labels[c]))+'</option>').join("");
  const codes=mainStages.concat(Object.keys(labels).filter(c=>!mainStages.includes(c)));
  const group=(kind,name)=>'<optgroup label="'+name+'">'+options(codes.filter(c=>labels[c][2]===kind))+'</optgroup>';
  const kindField=field(path+".kind",t("所属分类","Category"),[
    ["",t("请选择","Choose a category")],["case",t("案件进展","Case development")],["context",t("其他动态","Other update")]
  ]);
  return '<div data-choice><label>'+title+'<select data-path="'+path+'"><option value="">'+empty+'</option>'+
    '<option value="__custom"'+(custom?' selected':'')+'>'+t("手动填写…","Custom…")+'</option>'+
    group("case",t("案件进展","Case developments"))+group("context",t("其他动态","Other updates"))+
    '</select></label>'+(custom?kindField+field(path+".zh","中文")+field(path+".en","English"):"")+'</div>';
}
function updateTitle(v,i){
  const stage=window.CaseLabels.stage[v.stage];
  return (i+1)+" · "+(v.date||"—")+" · "+
    (stage?t(...stage)+" · ":v.stage?.[lang]?v.stage[lang]+" · ":"")+(v[lang]||v.src.label);
}
function records(){
  const media=tab===3, key=collection(), items=form.person[key];
  let html=btn("insert",media?t("＋ 添加报道","＋ Add report"):t("＋ 添加进展","＋ Add update"));
  if(items.length>1)html='<div class="row">'+html+btn("newest",t("最新在前","Newest first"))+
    btn("oldest",t("最早在前","Oldest first"))+'</div>';
  if(media) html+=hint(t("折叠标题按网址生效，共用该链接的人物页也会同步。报道分类决定统计。","Headline folding applies to every profile sharing that URL. Outlet kind determines statistics."))+
    '<datalist id="outlets">'+[...new Set(state.people.flatMap(p=>p.media.map(m=>m.outlet)))].sort().map(s=>'<option value="'+esc(s)+'">').join("")+'</datalist>';
  if(!media) html=grid(field("person.caseStatus",t("案件追踪状态","Case tracking status"),[
    ["active",t("持续追踪","Active")],["non-active",t("暂停追踪","Non-active")]
  ],true)+field("person.caseSummary.zh",t("案件摘要 · 中文","Case summary · Chinese"),"area")+
    field("person.caseSummary.en",t("案件摘要 · 英文","Case summary · English"),"area"))+
    hint(t("摘要留空时，该语言显示最近一条案件进展的类别。追踪状态仅供编辑使用，不改变 Agent 搜索频率。","Leave either language blank to show the latest case category in that language. Tracking status does not affect Agent searches."))+html;
  return html+items.map((v,i)=>{
    const path="person."+key+"."+i+".";
    const f=(k,...args)=>field(path+k,...args);
    let fields=f("date",t("日期（可只填年月）","Date (month accepted)"),"text",false,'placeholder="YYYY-MM-DD"');
    if(media) fields+=f("outlet",t("媒体名称","Outlet"),"text",false,'list="outlets"')+f("kind",t("媒体类别","Outlet kind"),kinds())+
      f("lang",t("报道语言","Language"),[["",t("默认","Default")],["en","English"],["zh","中文"]])+
      f("title",t("标题","Headline"),"text",true)+f("url",t("链接","URL"),"url",true)+
      '<label class="wide"><input data-fold="'+i+'" type="checkbox" '+(form.fold.includes(v.url)?"checked":"")+'> '+t("默认折叠此标题","Fold headline by default")+'</label>'+
      f("type",t("人物页筛选标签（选填）","Profile filter (optional)"),[["",t("不设置","None")],...["news","legal","community","politics","statements","tv","victim"].map((v,i)=>[v,t(["新闻","司法","社群","政治","声明","电视","人物"][i],v)])])+
      f("hl",t("重点报道","Highlight"),"checkbox")+f("us",t("美国来源","US source"),"checkbox");
    else fields+=stageChoice(i)+
      f("scheduled",t("预定出庭或听证（选填）","Scheduled court date (optional)"),"date")+
      f("court",t("法院正式名称","Court name"))+f("level",t("法院级别","Court level"),caseOptions("level",t("未确认","Unconfirmed")))+
      f("src.label",t("来源名称","Source"))+f("src.url",t("来源链接","Source URL"),"url",true)+f("zh","中文","area")+f("en","English","area");
    return '<details><summary>'+esc(media?(i+1)+" · "+(v.date||"—")+" · "+v.outlet+" · "+v.title:updateTitle(v,i))+'</summary>'+grid(fields+actions(i,items.length))+'</details>';
  }).join("");
}
function photos(){
  const items=form.person.photos;
  return hint(t("可选 JPG、PNG、WebP。移除照片仅删除人物页引用，保留原文件。","Choose JPG, PNG or WebP. Removing a photo keeps the original file."))+
    '<input id="image" type="file" accept="image/jpeg,image/png,image/webp" multiple>'+
    items.map((v,i)=>{
      const path="person.photos."+i+".";
      return '<article><img alt="" src="'+esc(form.images[v.src]?"data:image/"+(v.src.endsWith("jpg")?"jpeg":v.src.split(".").pop())+";base64,"+form.images[v.src]:v.src)+'"><small>'+esc(v.src)+" · "+v.w+" × "+v.h+'</small>'+
        grid(field(path+"by",t("照片署名","Photo credit"))+field(path+"url",t("照片来源网址","Source URL"),"url")+actions(i,items.length))+'</article>';
    }).join("");
}
function locationPanel(){
  const {w,h,d,dots}=state.geo, p=form.person, normalize=s=>s.toLowerCase().replace(/\s+/g,"");
  const same=state.people.filter(v=>normalize(v.place)===normalize(p.place)&&dots[v.id]);
  const point=form.point||dots[p.id]||(same.length?[0,1].map(k=>same.reduce((n,v)=>n+dots[v.id][k],0)/same.length):null);
  return '<h2>'+esc(p.place)+'</h2>'+hint(form.point?t("已选新位置","New position selected"):dots[p.id]?t("使用原有坐标","Existing coordinates"):same.length?t("自动沿用同城位置，无需手动设置","Using existing city automatically"):t("新城市，请点击地图定位","New city. Click the map to set the location."))+
    '<svg id="geo" viewBox="0 0 '+w+" "+h+'"><path d="'+esc(d)+'" fill="none" stroke="#747982"/>'+
    Object.values(dots).map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#aab1bd"/>').join("")+
    (point?'<circle cx="'+point[0]+'" cy="'+point[1]+'" r="10" fill="#ffb868" stroke="#fff1d6"/>':"")+'</svg>'+
    btn("reset",t("撤销本次定位","Undo location change"))+
    hint(t("此处显示原始位置，首页会自动避让重叠的烛光。","These are anchor points. The homepage separates nearby candles."));
}

function title(){
  $("#name").textContent=form.person.name||t("新增人物","New profile");
  $("#identity").textContent=form.person.id+"  /  "+form.person.place;
}
function supportPanel(){
  const types=[
    ["fundraiser",t("支持家属","Support the Family")],["memorial",t("纪念基金","Memorial Fund")],
    ["event",t("纪念活动","Memorial Event")],["appeal",t("家属呼吁","Family Appeal")],
    ["tips",t("提供线索","Share Information")],["other",t("其他支持方式","Other Ways to Help")]
  ];
  return btn("insert",t("＋ 添加援助信息","＋ Add resource"))+
    hint(t("核实发起人、受益人及链接状态后再公开。说明中请写明平台和用途。活动结束或筹款暂停时取消公开。","Verify the organizer, recipient and link before publishing. Name the platform and purpose. Hide expired events and paused fundraisers."))+
    (form.person.support||[]).map((item,i)=>{
      const f=(key,...args)=>field("person.support."+i+"."+key,...args);
      return "<article>"+grid(f("type",t("类别","Category"),types)+f("checked",t("最近核实日期","Last checked"),"date")+
        f("zh",t("中文说明","Chinese description"))+f("en",t("英文说明","English description"))+
        f("url",t("公开链接","Public URL"),"url",true,'placeholder="https://"')+
        f("active",t("已核实，公开显示","Verified, show publicly"),"checkbox",true)+actions(i,form.person.support.length))+"</article>";
    }).join("");
}
function panel(open=-1){
  title();
  const labels=lang==="zh"?["基本资料","生平与案件","进展","报道","照片","地图","支持与纪念"]:["Profile","Life & incident","Updates","Reports","Photos","Map","Support & Remembrance"];
  $("#tabs").innerHTML=labels.map((s,i)=>'<button class="'+(tab===i?"active":"")+'" data-tab="'+i+'">'+s+(collection(i)?" · "+(form.person[collection(i)]||[]).length:"")+'</button>').join("");
  $("#panel").innerHTML=[basics,story,records,records,photos,locationPanel,supportPanel][tab]();
  $("#panel").scrollTop=0;
  const target=$("#panel").querySelectorAll("details")[open];
  if(target){target.open=true;target.scrollIntoView({block:"nearest"})}
}
$("#lang").onclick=()=>{lang=lang==="zh"?"en":"zh";render()};
$("#query").oninput=list;
$("#list").onclick=e=>{const b=e.target.closest("button");if(b)select(b.dataset.person)};
$("#add").onclick=()=>select(null);
$("#tabs").onclick=e=>{if(e.target.dataset.tab){tab=+e.target.dataset.tab;panel()}};
$("#panel").oninput=e=>{
  const el=e.target, path=el.dataset.path;
  if(el.type==="file")return;
  if(el.id==="aliases")form.aliases=el.value.split("\n");
  else if(el.dataset.fold!==undefined){
    const url=form.person.media[+el.dataset.fold].url;
    if(!url){el.checked=false;alert(t("请先填写网址","Enter the URL first"));return}
    form.fold=form.fold.filter(v=>v!==url);
    if(el.checked)form.fold.push(url);
  }else if(path){
    if(path.startsWith("person.archive.")&&!form.person.archive)form.person.archive=pair();
    if(path.startsWith("person.caseSummary."))form.person.caseSummary??=pair();
    const keys=path.split("."),key=keys.pop(),obj=get(keys.join("."));
    let value=el.type==="checkbox"?el.checked:el.type==="number"?Number(el.value):el.value;
    if(path.endsWith(".url")&&form.fold.includes(obj.url)&&path.startsWith("person.media.")){
      form.fold=form.fold.map(s=>s===obj.url?value:s);
    }
    if(path==="person.year"&&!form.original&&!form.person.photos.length&&value>=1000&&value<=9999){
      form.person.id=nextId(value);
      $('[data-path="person.id"]').value=form.person.id;
    }
    if(path==="person.age_zh"&&!value)value=null;
    if(path==="person.age"&&/^\d+$/.test(value))value=Number(value);
    if(key==="date"&&path.startsWith("person.media.")&&!value)value=null;
    const choice=key==="stage";
    if(choice&&value==="__custom"){
      const preset=window.CaseLabels[key][obj[key]];
      value={zh:preset?.[0]||"",en:preset?.[1]||"",kind:""};
    }
    if(["type","lang","stage","scheduled","court","level"].includes(key)&&!value)delete obj[key];
    else obj[key]=value;
    if(["person.name","person.place","person.id","person.year"].includes(path))title();
    if(path==="person.place")form.point=null;
    const summary=el.closest("details")?.querySelector("summary");
    if(summary){
      const i=Number(path.split(".")[2]),v=form.person[collection()][i];
      summary.textContent=tab===3?(i+1)+" · "+(v.date||"—")+" · "+v.outlet+" · "+v.title:updateTitle(v,i);
    }
    if(choice){
      const i=Number(keys[2]);
      el.closest("[data-choice]").outerHTML=stageChoice(i);
    }
  }else return;
  changed();
};
$("#panel").onclick=e=>{
  const geo=e.target.closest("#geo");
  if(geo){
    const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(geo.getScreenCTM().inverse());
    form.point=[pt.x,pt.y].map(v=>Math.round(v*10)/10);
    changed();panel();return;
  }
  const a=e.target.dataset.act,s=e.target.dataset.i;
  if(!a)return;
  if(tab===6&&a==="insert")form.person.support??=[];
  const items=form.person[collection()],i=Number(s);
  let open=-1;
  if(a==="delete"){reviewDeletion();return}
  if(a==="newest"||a==="oldest"){
    items.sort((a1,b1)=>{
      if(!a1.date||!b1.date)return Number(!!b1.date)-Number(!!a1.date);
      return (a==="newest"?-1:1)*a1.date.localeCompare(b1.date);
    });
  }else if(a==="insert"){
    items.unshift(tab===6?{type:"fundraiser",...pair(),url:"",checked:"",active:false}:tab===2?{date:"",...pair(),src:{label:"",url:""}}:{outlet:"",kind:"local_news",title:"",url:"",date:null});
    open=0;
  }else if(a==="remove"){
    if(!confirm(t("从本条资料中移除？","Remove from this profile?")))return;
    items.splice(i,1);
    if(tab===6&&!items.length)delete form.person.support;
  }else if(a==="up"||a==="down"){
    open=i+(a==="up"?-1:1);
    items.splice(open,0,items.splice(i,1)[0]);
  }else if(a==="reset")form.point=null;
  else if(a==="mark"){
    const el=$('[data-path="person.what.'+s+'"]'),text=el.value,part=text.slice(el.selectionStart,el.selectionEnd).trim();
    if(!part||text.indexOf(part)!==text.lastIndexOf(part)||form.parts[s].includes(part)){
      alert(t("请选择一处不重复的文字","Select a unique passage"));return;
    }
    form.parts[s].push(part);
    form.parts[s].sort((a,b)=>text.indexOf(a)-text.indexOf(b));
  }else if(a==="unmark")form.parts[s[0]+s[1]].splice(+s.slice(2),1);
  changed();panel(open);
};
$("#panel").onchange=async e=>{
  if(e.target.id!=="image")return;
  const dest=form;
  try{
    for(const f of e.target.files){
      const ext={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"}[f.type];
      if(!ext||f.size>12*1024*1024)throw Error(t("仅支持 12 MB 以内的 JPG、PNG 或 WebP","Choose JPG, PNG or WebP up to 12 MB"));
      if(!/^[a-z0-9_-]+$/i.test(dest.person.id))throw Error(t("请先填写编号","Enter the ID first"));
      const image=new Image();
      image.src=await new Promise((resolve,reject)=>{
        const reader=new FileReader(); reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(f);
      });
      await image.decode();
      if(form!==dest)return;
      const src="photos/editor/"+form.person.id+"-"+crypto.randomUUID().replaceAll("-","").slice(0,16)+"."+ext;
      form.images[src]=image.src.split(",")[1];
      form.person.photos.push({src,w:image.naturalWidth,h:image.naturalHeight,by:"",url:""});
      changed();
    }
  }catch(err){alert(err.message)}
  panel();
};
function payload(){
  const copy=structuredClone(form);
  const p=copy.person;
  if(p.archive&&!p.archive.zh&&!p.archive.en)p.archive=null;
  for(const src in copy.images)if(!p.photos.some(ph=>ph.src===src))delete copy.images[src];
  return copy;
}
$("#export").onclick=()=>{
  const link=document.createElement("a");
  link.href=URL.createObjectURL(new Blob([JSON.stringify(payload(),null,2)],{type:"application/json"}));
  link.download=form.person.id+".draft.json";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
};
$("#import").onclick=()=>$("#draft").click();
$("#draft").onchange=async e=>{
  try{
    const draft=JSON.parse(await e.target.files[0].text());
    if(!draft.person?.id||!draft.parts||!draft.revision||!Array.isArray(draft.person.media))throw Error(t("草稿格式无效","Invalid draft"));
    if(!discard())return;
    if(draft.revision!==state.revision){
      if(draft.original&&draft.base!==profileVersion(draft.original))throw Error(t("此人物资料已变化，请在最新人物页手动合并草稿。","This profile changed. Merge this draft into the latest profile manually."));
      draft.revision=state.revision;
      if(draft.generated<state.generated)draft.generated=state.generated;
    }
    form=draft;tab=0;changed();render();
  }catch(err){alert(err.message)}
  e.target.value="";
};
function dialog(label,content,preview=false){
  modal.classList.toggle("preview",preview);
  $("dialog h2").textContent=label;
  $("#result").innerHTML=content;
  if(!modal.open)modal.showModal();
}
$("#close").onclick=()=>modal.close();
modal.onclose=()=>{$("#result").innerHTML=""};
async function reviewDeletion(){
  const p=state.people.find(v=>v.id===form.original);
  if(!p||busy)return;
  busy=true;
  const req={original:p.id,revision:form.revision};
  try{
    const plan=await api("check-delete",req);
    const files=plan.files.map(f=>'<li>'+esc(plan.removed.includes(f)?t("删除 ","Remove "):t("更新 ","Update "))+esc(f)+'</li>').join("");
    dialog(t("删除人物","Delete profile"),
      '<h3>'+esc(p.name)+" · "+esc(p.id)+'</h3>'+
      hint(t("将移除此人物、进展、报道、专属照片、地图点、折叠规则和检索别名。其他人物共用的资料会保留。",
        "Removes this profile, updates, reports, exclusive photos, map point, folding rules and aliases. Shared resources are kept."))+
      (dirty?hint(t("未保存的修改也会丢失。","Unsaved edits will also be lost.")):"")+
      '<ul>'+files+'</ul><label>'+esc(t("输入编号确认删除 ","Type the ID to confirm ")+p.id)+
      '<input id="delete-id" autocomplete="off"></label><br><button id="delete-confirm" disabled>'+
      t("备份并删除","Back up and delete")+'</button>');
    const input=$("#delete-id"),button=$("#delete-confirm");
    input.oninput=()=>{button.disabled=input.value.trim()!==p.id};
    input.focus();
    button.onclick=async()=>{
      button.disabled=true;
      try{
        const result=await api("delete",{...req,proof:plan.proof,confirm:input.value.trim()});
        dirty=false;
        state=await api("state");
        $("#query").value="";
        select(state.people[0]?.id);
        dialog(t("已从本地删除","Deleted locally"),hint(t("备份目录","Backup folder"))+hint(result.backup));
      }catch(err){dialog(t("请检查","Review"),hint(err.message))}
    };
  }catch(err){dialog(t("请检查","Review"),hint(err.message))}
  finally{busy=false}
}
async function review(action){
  if(busy)return;
  busy=true;
  const copy=payload();
  try{
    const r=await api(action==="preview"?"preview":"check",copy);
    if(action==="preview"){
      dialog(t("人物页预览","Profile preview"),'<iframe title="Preview" src="'+esc(r.url+"#/"+lang+"/p/"+copy.person.id)+'"></iframe>',true);
      return;
    }
    const lines=items=>'<ul>'+items.map(v=>'<li>'+esc(v)+'</li>').join("")+'</ul>';
    dialog(t("保存前检查","Review changes"),hint(r.warnings.length?t("以下提醒不阻止保存","Warnings do not block saving"):t("检查通过","Checks passed"))+
      lines(r.warnings)+hint(r.files.length?t("将更新以下本地文件","Local files to update"):t("文件没有变化","No file changes"))+lines(r.files)+
      (action==="save"&&r.files.length?'<button class="primary" id="confirm">'+t("备份并保存","Back up and save")+'</button>':""));
    if($("#confirm"))$("#confirm").onclick=async()=>{
      $("#confirm").disabled=true;
      try{
        const saved=await api("save",copy);
        dirty=false;
        state=await api("state");
        select(copy.person.id);
        dialog(t("已保存到本地","Saved locally"),hint(t("备份目录","Backup folder"))+hint(saved.backup));
      }catch(err){dialog(t("请检查","Review"),hint(err.message))}
    };
  }catch(err){dialog(t("请检查","Review"),hint(err.message))}
  finally{busy=false}
}
for(const action of ["check","save","preview"]) $("#"+action).onclick=()=>review(action);
if(location.protocol==="file:")$("#status").textContent="请运行 python editor/editor.py · Run python editor/editor.py";
else api("state").then(s=>{
  state=s;
  $("#workspace").hidden=false;
  select(s.people[0]?.id);
}).catch(err=>{$("#status").textContent=err.message});
