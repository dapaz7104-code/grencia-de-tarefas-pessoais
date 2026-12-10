const KEY='organiza-tarefas-v1', $=id=>document.getElementById(id);
const iso=d=>{const x=new Date(d);return new Date(x-x.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const today=iso(new Date());$('today').textContent=new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}).toUpperCase();
const initial=[{id:1,title:'Revisar conteúdo da aula',description:'Ler as anotações e separar dúvidas para a próxima aula.',date:iso(Date.now()+86400000),priority:'high',done:false,created:1},{id:2,title:'Organizar materiais de estudo',description:'Separar arquivos e atualizar a pasta das disciplinas.',date:iso(Date.now()+2*86400000),priority:'medium',done:false,created:2},{id:3,title:'Fazer uma pausa e caminhar',description:'Reservar alguns minutos para descansar a mente.',date:today,priority:'low',done:true,created:3}];
let tasks;try{tasks=JSON.parse(localStorage.getItem(KEY))||initial}catch{tasks=initial}
let view='all',priorityFilter='all',editId=null;
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function persist(){localStorage.setItem(KEY,JSON.stringify(tasks))}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2100)}
function render(){
 $('total').textContent=tasks.length;$('pending').textContent=tasks.filter(t=>!t.done).length;$('done').textContent=tasks.filter(t=>t.done).length;
 const names={all:'Todas as tarefas',today:'Para hoje',pending:'Pendentes',done:'Concluídas'};$('heading').textContent=names[view];
 let q=$('search').value.trim().toLowerCase(),arr=tasks.filter(t=>(view==='all'||(view==='today'&&t.date===today)||(view==='pending'&&!t.done)||(view==='done'&&t.done))&&(priorityFilter==='all'||t.priority===priorityFilter)&&(`${t.title} ${t.description}`.toLowerCase().includes(q)));
 const sort=$('sort').value;arr.sort((a,b)=>sort==='new'?b.created-a.created:sort==='priority'?({high:0,medium:1,low:2}[a.priority]-{high:0,medium:1,low:2}[b.priority]):a.date.localeCompare(b.date));
 $('list').innerHTML=arr.map(t=>`<article class="task ${t.done?'done':''}"><input type="checkbox" aria-label="Marcar ${safe(t.title)} como concluída" data-check="${t.id}" ${t.done?'checked':''}><div><h3>${safe(t.title)}</h3><p>${safe(t.description||'Sem descrição')}</p></div><div class="taskmeta"><span class="tag ${t.priority}">${({high:'Alta',medium:'Média',low:'Baixa'})[t.priority]}</span><span class="due">${new Date(t.date+'T00:00:00').toLocaleDateString('pt-BR')}</span><button class="icon" data-edit="${t.id}" title="Editar">✎</button><button class="icon" data-delete="${t.id}" title="Excluir">×</button></div></article>`).join('');
 $('empty').hidden=arr.length!==0;
}
function openModal(id=null){editId=id;const t=tasks.find(x=>x.id===id);$('modalTitle').textContent=t?'Editar tarefa':'Nova tarefa';$('title').value=t?.title||'';$('description').value=t?.description||'';$('date').value=t?.date||today;$('priority').value=t?.priority||'medium';$('error').textContent='';$('modal').showModal();$('title').focus()}
function closeModal(){$('modal').close()}
$('add').onclick=()=>openModal();$('emptyAdd').onclick=()=>openModal();$('close').onclick=closeModal;$('cancel').onclick=closeModal;
$('form').onsubmit=e=>{e.preventDefault();const title=$('title').value.trim(),date=$('date').value;if(!title){$('error').textContent='Informe o nome da tarefa.';return}if(!date){$('error').textContent='Escolha uma data de entrega.';return}if(date<today){$('error').textContent='A data não pode estar no passado.';return}
const data={title,description:$('description').value.trim(),date,priority:$('priority').value};if(editId){tasks=tasks.map(t=>t.id===editId?{...t,...data}:t);toast('Tarefa atualizada!')}else{tasks.push({id:Date.now(),...data,done:false,created:Date.now()});toast('Tarefa adicionada!')}persist();closeModal();render()};
$('list').onclick=e=>{const check=e.target.closest('[data-check]'),edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');if(check){const id=Number(check.dataset.check);tasks=tasks.map(t=>t.id===id?{...t,done:check.checked}:t);persist();render()}if(edit)openModal(Number(edit.dataset.edit));if(del){const id=Number(del.dataset.delete);if(confirm('Excluir esta tarefa?')){tasks=tasks.filter(t=>t.id!==id);persist();render();toast('Tarefa excluída.')}}};
document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>{view=b.dataset.view;document.querySelectorAll('.nav').forEach(x=>x.classList.toggle('active',x===b));render()});
document.querySelectorAll('.filter').forEach(b=>b.onclick=()=>{priorityFilter=b.dataset.priority;document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));render()});
$('search').oninput=render;$('sort').onchange=render;render();