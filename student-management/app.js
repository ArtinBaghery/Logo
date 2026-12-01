"use strict";
const STORAGE_KEY="campusdesk-demo-v1";
const starter={
 students:[
  {id:"ST1001",name:"Maya Johnson",email:"maya@example.test",department:"Software Engineering",year:2},
  {id:"ST1002",name:"Leo Martinez",email:"leo@example.test",department:"Computer Engineering",year:3},
  {id:"ST1003",name:"Nora Chen",email:"nora@example.test",department:"Software Engineering",year:1},
  {id:"ST1004",name:"Samir Haddad",email:"samir@example.test",department:"Information Systems",year:2}],
 courses:[
  {id:"CS201",title:"Object-Oriented Programming",teacher:"Dr. Williams",credits:4,day:"Monday",time:"09:00",room:"B-204"},
  {id:"CS205",title:"Database Systems",teacher:"Dr. Patel",credits:3,day:"Tuesday",time:"11:00",room:"C-103"},
  {id:"MA210",title:"Discrete Mathematics",teacher:"Dr. Brown",credits:3,day:"Wednesday",time:"10:00",room:"A-112"},
  {id:"SE220",title:"Software Design",teacher:"Dr. Morris",credits:4,day:"Thursday",time:"13:00",room:"B-110"}],
 enrollments:[
  {studentId:"ST1001",courseId:"CS201",grade:89},{studentId:"ST1001",courseId:"CS205",grade:93},{studentId:"ST1001",courseId:"MA210",grade:85},
  {studentId:"ST1002",courseId:"CS205",grade:76},{studentId:"ST1002",courseId:"SE220",grade:84},
  {studentId:"ST1003",courseId:"CS201",grade:91},{studentId:"ST1003",courseId:"MA210",grade:88},
  {studentId:"ST1004",courseId:"CS205",grade:79},{studentId:"ST1004",courseId:"SE220",grade:86}]
};
const deepCopy=o=>JSON.parse(JSON.stringify(o));
function load(){try{const x=JSON.parse(localStorage.getItem(STORAGE_KEY));if(x&&Array.isArray(x.students)&&Array.isArray(x.courses)&&Array.isArray(x.enrollments))return x;}catch{}return deepCopy(starter)}
let db=load(),role=null,studentId=null,page="overview",filter="";
const el=id=>document.getElementById(id);
const escapeHtml=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const percent=n=>typeof n==="number"?n+"%":"Pending";
const student=()=>db.students.find(s=>s.id===studentId);
const course=id=>db.courses.find(c=>c.id===id);
const letter=n=>n>=90?"A":n>=80?"B":n>=70?"C":n>=60?"D":"F";
const showNumber=n=>n.toLocaleString("en");
const gradeMark=n=>typeof n==="number"?letter(n):"—";
const formatAvg=arr=>{const grades=arr.map(x=>x.grade).filter(g=>typeof g==="number");return grades.length?(grades.reduce((a,b)=>a+b,0)/grades.length).toFixed(1)+"%":"N/A"};
function persist(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(db));}catch{alert("Browser storage is unavailable. Your changes may not persist.");}}
function alertNotice(msg){el("notice").textContent=msg;el("notice").classList.remove("hidden");}
function clearNotice(){el("notice").classList.add("hidden")}
const uiRoles={
 student:[["overview","▦","Overview"],["profile","♙","My profile"],["courses","▤","My courses"],["schedule","▦","Class schedule"],["grades","☆","My grades"]],
 admin:[["overview","▦","Overview"],["students","♧","Students"],["courses","▤","Courses"],["schedule","▦","Class schedule"],["grades","☆","Grades"]]
};
function init(){el("studentSelect").innerHTML=db.students.map(s=>'<option value="'+escapeHtml(s.id)+'">'+escapeHtml(s.name)+" ("+escapeHtml(s.id)+")</option>").join("");
 el("studentLogin").onclick=()=>enter("student",el("studentSelect").value);
 el("adminLogin").onclick=()=>enter("admin");
 el("logout").onclick=()=>{role=null;studentId=null;el("appScreen").classList.add("hidden");el("loginScreen").classList.remove("hidden");el("studentSelect").innerHTML=db.students.map(s=>'<option value="'+escapeHtml(s.id)+'">'+escapeHtml(s.name)+" ("+escapeHtml(s.id)+")</option>").join("");};
 el("menuToggle").onclick=()=>el("sidebar").classList.toggle("show");
}
function enter(r,sid){role=r;studentId=sid||null;page="overview";el("loginScreen").classList.add("hidden");el("appScreen").classList.remove("hidden");el("roleLabel").textContent=r==="admin"?"Admin demo":"Student demo";render()}
function setPage(p){page=p;filter="";el("sidebar").classList.remove("show");render()}
function render(){clearNotice();const entries=uiRoles[role];if(!entries.find(e=>e[0]===page))page="overview";
 el("nav").innerHTML=entries.map(([id,ico,name])=>'<button type="button" data-nav="'+id+'" class="'+(page===id?"active":"")+'"><span>'+ico+"</span>"+name+"</button>").join("");
 el("nav").querySelectorAll("[data-nav]").forEach(b=>b.onclick=()=>setPage(b.dataset.nav));
 const headings={overview:["WORKSPACE","Overview","Your campus information at a glance."],profile:["STUDENT","My profile","Your personal and academic details."],courses:["ACADEMICS",role==="admin"?"Courses":"My courses","All course information in one place."],students:["MANAGEMENT","Students","Manage fictional student records."],schedule:["ACADEMICS","Class schedule","Keep track of class times and rooms."],grades:["ACADEMICS","Grades","Track academic progress and results."]};
 const h=headings[page];el("pageEyebrow").textContent=h[0];el("pageTitle").textContent=h[1];el("pageSubtitle").textContent=h[2];el("crumbPage").textContent=h[1];
 const action=role==="admin"&&page==="students"?"<button class='action-btn' id='addRecord'>+ Add student</button>":role==="admin"&&page==="courses"?"<button class='action-btn' id='addRecord'>+ Add course</button>":role==="admin"&&page==="grades"?"<button class='action-btn' id='addRecord'>+ Add grade</button>":"";
 el("headerAction").innerHTML=action;
 el("pageContent").innerHTML='<div class="demo-warning">Demo only: fictional information, no real university records or authentication. Admin changes stay in this browser.</div>'+views[page]();
 const add=el("addRecord");if(add)add.onclick=()=>openEditor(page==="students"?"student":page==="courses"?"course":"grade");
 const search=el("searchRecords");if(search){search.value=filter;search.oninput=e=>{filter=e.target.value.toLowerCase();const tbody=el("records");if(tbody)tbody.innerHTML=tableBody(page);bindRows();};}
 bindRows();
}
function stat(title,value,icon,sub){return '<div class="panel"><span class="stat-icon">'+icon+'</span><div class="stat-label">'+escapeHtml(title)+'</div><div class="stat-value">'+escapeHtml(value)+'</div><div class="stat-foot">'+escapeHtml(sub)+'</div></div>'}
function table(headers,rows){return '<div class="table-wrap"><table><thead><tr>'+headers.map(t=>'<th>'+escapeHtml(t)+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div>'}
function td(s){return '<td>'+escapeHtml(s)+'</td>'}
function pill(s,cls=""){return '<span class="pill '+cls+'">'+escapeHtml(s)+'</span>'}
function rowActions(key){return '<td><button class="small-btn ghost" data-edit="'+escapeHtml(key)+'">Edit</button> <button class="small-btn danger" data-delete="'+escapeHtml(key)+'">Delete</button></td>'}
function enrollments(){return role==="student"?db.enrollments.filter(e=>e.studentId===studentId):db.enrollments}
const views={
 overview(){if(role==="student"){const s=student();if(!s)return '<div class="panel">This demo student no longer exists. Sign out and choose another student.</div>';const list=enrollments();const lessons=list.map(e=>course(e.courseId)).filter(Boolean);
 return '<div class="grid stats">'+stat("My courses",showNumber(lessons.length),"▤","Currently enrolled")+stat("Average grade",formatAvg(list),"☆","Across graded classes")+stat("Classes this week",showNumber(lessons.length),"▦","Weekly sessions")+stat("Academic year","Year "+s.year,"♙",s.department)+'</div><div class="grid two-col"><section class="panel"><h2 class="section-title">My courses</h2>'+table(["COURSE","INSTRUCTOR","GRADE"],list.map(e=>{const c=course(e.courseId);return c?'<tr>'+td(c.id+" · "+c.title)+td(c.teacher)+'<td>'+pill(percent(e.grade),e.grade>=80?"":"gold")+'</td></tr>':""}))+'</section><section class="panel"><h2 class="section-title">Upcoming classes</h2><div class="card-list">'+lessons.map(c=>'<div class="list-item"><div class="list-dot">'+escapeHtml(c.day.slice(0,2))+'</div><div><strong>'+escapeHtml(c.title)+'</strong><small>'+escapeHtml(c.day+" · "+c.time+" · "+c.room)+'</small></div></div>').join("")+'</div></section></div>'}
 return '<div class="grid stats">'+stat("Total students",showNumber(db.students.length),"♧","Registered demo students")+stat("Courses",showNumber(db.courses.length),"▤","Available courses")+stat("Enrollments",showNumber(db.enrollments.length),"▦","Student-course links")+stat("Average grade",formatAvg(db.enrollments),"☆","Across graded records")+'</div><div class="grid two-col"><section class="panel"><h2 class="section-title">Student directory</h2>'+table(["STUDENT","DEPARTMENT","YEAR"],db.students.map(s=>'<tr>'+td(s.name)+td(s.department)+td("Year "+s.year)+'</tr>'))+'</section><section class="panel"><h2 class="section-title">Courses at a glance</h2><div class="card-list">'+db.courses.map(c=>'<div class="list-item"><div class="list-dot">'+escapeHtml(c.id.slice(0,2))+'</div><div><strong>'+escapeHtml(c.title)+'</strong><small>'+escapeHtml(c.id+" · "+c.teacher)+'</small></div></div>').join("")+'</div></section></div>'
 },
 profile(){const s=student();if(!s)return '<div class="panel">Student not found</div>';return '<div class="panel"><div class="student-detail"><div class="avatar">'+escapeHtml(s.name.split(" ").map(w=>w[0]).slice(0,2).join(""))+'</div><div><h2>'+escapeHtml(s.name)+'</h2><p class="muted">Active demo student · '+escapeHtml(s.department)+'</p></div></div><hr style="border:0;border-top:1px solid #edf0f4;margin:26px 0"><dl class="detail-grid">'+Object.entries({"Student ID":s.id,"Full name":s.name,"Email":s.email,"Department":s.department,"Academic year":"Year "+s.year}).map(([k,v])=>'<div class="field"><dt>'+escapeHtml(k)+'</dt><dd>'+escapeHtml(v)+'</dd></div>').join("")+'</dl></div>'
 },
 students(){return '<section class="panel"><div class="toolbar"><h2 class="section-title">Student records</h2><input id="searchRecords" placeholder="Search students..." aria-label="Search students"></div>'+table(["ID","STUDENT","EMAIL","DEPARTMENT","YEAR","ACTIONS"],['<tbody-placeholder>']) .replace("<tbody-placeholder>",'<span id="placeholder"></span>').replace("<tbody><span id=\"placeholder\"></span></tbody>",'<tbody id="records">'+tableBody("students")+'</tbody>')+'</section>'},
 courses(){const admin=role==="admin";return '<section class="panel"><div class="toolbar"><h2 class="section-title">'+(admin?"Course directory":"My enrolled courses")+'</h2>'+(admin?'<input id="searchRecords" placeholder="Search courses..." aria-label="Search courses">':'')+'</div>'+table(["CODE","COURSE","INSTRUCTOR","CREDITS","DAY & TIME",...(admin?["ACTIONS"]:[])],['<tbody-placeholder>']).replace("<tbody-placeholder>","").replace("<tbody></tbody>",'<tbody id="records">'+tableBody("courses")+'</tbody>')+'</section>'},
 schedule(){let list=role==="student"?enrollments().map(e=>course(e.courseId)).filter(Boolean):db.courses;const idx={Monday:1,Tuesday:2,Wednesday:3,Thursday:4,Friday:5,Saturday:6,Sunday:7};list.sort((a,b)=>(idx[a.day]||8)-(idx[b.day]||8)||a.time.localeCompare(b.time));return '<div class="panel"><h2 class="section-title">Weekly timetable</h2>'+table(["DAY","TIME","COURSE","ROOM","INSTRUCTOR"],list.map(c=>'<tr>'+td(c.day)+td(c.time)+td(c.title)+td(c.room)+td(c.teacher)+'</tr>'))+(list.length?"":'<div class="empty">No courses scheduled.</div>')+'</div>'},
 grades(){const admin=role==="admin";return '<div class="panel"><div class="toolbar"><h2 class="section-title">'+(admin?"All student grades":"My grades")+'</h2>'+(admin?'<input id="searchRecords" placeholder="Search grades..." aria-label="Search grades">':'')+'</div>'+table(["STUDENT","COURSE","GRADE","LETTER",...(admin?["ACTIONS"]:[])],[""]).replace("<tbody><tr></tr></tbody>",'<tbody id="records">'+tableBody("grades")+'</tbody>')+'</div>'}
};
function tableBody(view){let rows=[];
 if(view==="students")rows=db.students.filter(s=>[s.id,s.name,s.email,s.department].some(x=>x.toLowerCase().includes(filter))).map(s=>'<tr>'+td(s.id)+td(s.name)+td(s.email)+td(s.department)+td(s.year)+rowActions(s.id)+'</tr>');
 if(view==="courses"){let items=role==="student"?enrollments().map(e=>course(e.courseId)).filter(Boolean):db.courses;rows=items.filter(c=>[c.id,c.title,c.teacher,c.day].some(x=>x.toLowerCase().includes(filter))).map(c=>'<tr>'+td(c.id)+td(c.title)+td(c.teacher)+td(c.credits)+td(c.day+" "+c.time)+(role==="admin"?rowActions(c.id):"")+'</tr>')}
 if(view==="grades")rows=enrollments().filter(e=>{const s=db.students.find(s=>s.id===e.studentId),c=course(e.courseId);return ((s?.name||"")+" "+(s?.id||"")+" "+(c?.title||"")+" "+(c?.id||"")).toLowerCase().includes(filter)}).map(e=>{const s=db.students.find(s=>s.id===e.studentId),c=course(e.courseId);return '<tr>'+td(s?.name||"Unknown")+td(c?.title||"Unknown")+'<td>'+pill(percent(e.grade),e.grade>=80?"":"gold")+'</td>'+td(gradeMark(e.grade))+(role==="admin"?rowActions(e.studentId+"|"+e.courseId):"")+'</tr>'});
 return rows.length?rows.join(""):'<tr><td colspan="8" class="empty">No records found.</td></tr>';
}
function bindRows(){if(role!=="admin")return;document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>openEditor(page==="students"?"student":page==="courses"?"course":"grade",b.dataset.edit));document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>removeRecord(b.dataset.delete));}
function closeModal(){el("editModal")?.remove()}
function openEditor(kind,key){closeModal();let record=kind==="student"?db.students.find(x=>x.id===key):kind==="course"?db.courses.find(x=>x.id===key):db.enrollments.find(x=>x.studentId+"|"+x.courseId===key);
 const formfields=kind==="student"?[
 ["id","Student ID","text",record?.id||""],["name","Full name","text",record?.name||""],["email","Email","email",record?.email||""],["department","Department","text",record?.department||""],["year","Academic year","number",record?.year||1]
 ]:kind==="course"?[
 ["id","Course code","text",record?.id||""],["title","Course name","text",record?.title||""],["teacher","Instructor","text",record?.teacher||""],["credits","Credits","number",record?.credits||3],["day","Day of week","select",record?.day||"Monday"],["time","Class time","time",record?.time||"09:00"],["room","Room","text",record?.room||""]
 ]:[
 ["studentId","Student","studentSelect",record?.studentId||db.students[0]?.id||""],["courseId","Course","courseSelect",record?.courseId||db.courses[0]?.id||""],["grade","Grade (0–100)","number",record?.grade??""]
 ];
 const options=(type,value)=>{const a=type==="day"?["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map(x=>[x,x]):type==="student"?db.students.map(x=>[x.id,x.name+" ("+x.id+")"]):db.courses.map(x=>[x.id,x.title+" ("+x.id+")"]);return a.map(([v,t])=>'<option value="'+escapeHtml(v)+'"'+(value===v?" selected":"")+'>'+escapeHtml(t)+'</option>').join("")};
 const field=([id,label,type,value])=>'<label>'+escapeHtml(label)+(type==="select"||type==="studentSelect"||type==="courseSelect"?'<select name="'+id+'" required '+(record&&["id","studentId","courseId"].includes(id)?"disabled":"")+'>'+options(type==="select"?"day":type==="studentSelect"?"student":"course",value)+'</select>':'<input name="'+id+'" type="'+type+'" value="'+escapeHtml(value)+'" required '+(record&&id==="id"?"readonly":"")+(id==="year"?' min="1" max="8"':id==="credits"?' min="1" max="15"':id==="grade"?' min="0" max="100"':'')+'>')+'</label>';
 const d=document.createElement("div");d.id="editModal";d.className="modal";d.innerHTML='<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><h2 id="modalTitle">'+(record?"Edit ":"Add ")+kind+'</h2><p class="help">Demo information only. Do not enter real personal records.</p><form id="recordForm"><div class="form-grid">'+formfields.map(field).join("")+'</div><div class="modal-actions"><button type="button" class="small-btn ghost" id="closeModal">Cancel</button><button class="action-btn" type="submit">Save changes</button></div></form></div>';document.body.appendChild(d);el("closeModal").onclick=closeModal;d.addEventListener("click",e=>{if(e.target===d)closeModal()});el("recordForm").onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));const fresh=Object.fromEntries(Object.entries(data).map(([k,v])=>[k,typeof v==="string"?v.trim():v]));if(Object.values(fresh).some(v=>v==="")){alert("Complete all fields.");return;}if(kind==="student"){fresh.year=Number(fresh.year);if(!record&&db.students.some(x=>x.id===fresh.id)){alert("Student ID already exists.");return;}if(record)Object.assign(record,fresh);else db.students.push(fresh)}
 if(kind==="course"){fresh.credits=Number(fresh.credits);if(!record&&db.courses.some(x=>x.id===fresh.id)){alert("Course code already exists.");return;}if(record)Object.assign(record,fresh);else db.courses.push(fresh)}
 if(kind==="grade"){fresh.grade=Number(fresh.grade);if(!Number.isFinite(fresh.grade)||fresh.grade<0||fresh.grade>100){alert("Grade must be between 0 and 100.");return;}if(!record&&db.enrollments.some(x=>x.studentId===fresh.studentId&&x.courseId===fresh.courseId)){alert("This student already has a grade for that course.");return;}if(record)record.grade=fresh.grade;else db.enrollments.push(fresh)}
 persist();closeModal();filter="";render();alertNotice("Demo record saved in this browser.");};}
function removeRecord(key){if(!confirm("Delete this demo record? Related records may also be removed."))return;if(page==="students"){db.students=db.students.filter(x=>x.id!==key);db.enrollments=db.enrollments.filter(x=>x.studentId!==key)}if(page==="courses"){db.courses=db.courses.filter(x=>x.id!==key);db.enrollments=db.enrollments.filter(x=>x.courseId!==key)}if(page==="grades"){const [sid,cid]=key.split("|");db.enrollments=db.enrollments.filter(x=>!(x.studentId===sid&&x.courseId===cid))}persist();filter="";render();alertNotice("Demo record deleted.");}
document.addEventListener("DOMContentLoaded",init);
