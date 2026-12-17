import React,{useEffect,useMemo,useState} from 'react';
import {Routes,Route,Link,useNavigate,useParams,useSearchParams,useLocation} from 'react-router-dom';

const money=n=>n===0?'Бесплатно':`${n.toLocaleString('ru-RU')} ₽`;
const dateFmt=s=>new Date(s).toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
const getStore=(k,fb=[])=>{try{return JSON.parse(localStorage.getItem(k))??fb}catch{return fb}};
function App(){
 const [events,setEvents]=useState([]),[favs,setFavs]=useState(()=>getStore('afisha-favs')),[regs,setRegs]=useState(()=>getStore('afisha-regs'));
 const [theme,setTheme]=useState(()=>localStorage.getItem('afisha-theme')||'system');
 useEffect(()=>{fetch('/events.json').then(r=>r.json()).then(setEvents).catch(()=>setEvents([]))},[]);
 useEffect(()=>{localStorage.setItem('afisha-favs',JSON.stringify(favs))},[favs]);
 useEffect(()=>{localStorage.setItem('afisha-regs',JSON.stringify(regs))},[regs]);
 useEffect(()=>{localStorage.setItem('afisha-theme',theme);document.documentElement.dataset.theme=theme},[theme]);
 const toggleFav=id=>setFavs(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id]);
 const addReg=r=>setRegs(v=>[r,...v]);
 return <div className="app"><header className="top"><div className="wrap nav"><Link className="brand" to="/">АФИША<span>ГОРОДА</span></Link><nav><Link to="/">Мероприятия</Link><Link to="/favorites">Избранное <b>{favs.length}</b></Link><Link to="/registrations">Мои регистрации</Link></nav><select aria-label="Тема оформления" value={theme} onChange={e=>setTheme(e.target.value)}><option value="system">Авто тема</option><option value="light">Светлая</option><option value="dark">Тёмная</option></select></div></header>
 <main className="wrap"><Routes><Route path="/" element={<Home events={events}/>}/><Route path="/event/:id" element={<EventPage events={events} favs={favs} toggleFav={toggleFav} addReg={addReg}/>}/><Route path="/favorites" element={<Saved title="Избранное" ids={favs} events={events}/>}/><Route path="/registrations" element={<Registrations regs={regs}/>}/><Route path="*" element={<Empty title="Страница не найдена" action={<Link className="btn" to="/">На главную</Link>}/>}/></Routes></main><footer><div className="wrap">Афиша города · События, которые объединяют</div></footer></div>
}
function Home({events}){
 const [params,setParams]=useSearchParams(),[search,setSearch]=useState(params.get('q')||'');
 const cats=['концерт','выставка','лекция','спорт','детям'];
 const selected=params.getAll('category');
 const update=(k,v)=>{const p=new URLSearchParams(params);if(Array.isArray(v)){p.delete(k);v.forEach(x=>p.append(k,x))}else if(v)p.set(k,v);else p.delete(k);setParams(p)};
 const period=params.get('period')||'all',price=params.get('price')||'any',sort=params.get('sort')||'date';
 const now=new Date();
 const filtered=useMemo(()=>events.filter(e=>{
  const d=new Date(e.date);if(d<=now)return false;
  if(search&&!e.title.toLowerCase().includes(search.toLowerCase()))return false;
  if(selected.length&&!selected.includes(e.category))return false;
  if(period==='today'&&d.toDateString()!==now.toDateString())return false;
  if(period==='week'){const end=new Date(now);end.setDate(end.getDate()+7);if(d>end)return false}
  if(period==='range'){const from=params.get('from'),to=params.get('to');if(from&&d<new Date(from+'T00:00'))return false;if(to&&d>new Date(to+'T23:59'))return false}
  if(price==='free'&&e.price!==0)return false;if(price==='500'&&e.price>500)return false;if(price==='1000'&&e.price>1000)return false;
  return true
 }).sort((a,b)=>sort==='price'?a.price-b.price:new Date(a.date)-new Date(b.date)),[events,params,search]);
 useEffect(()=>{const p=new URLSearchParams(params);if(search)p.set('q',search);else p.delete('q');if(p.toString()!==params.toString())setParams(p,{replace:true})},[search]);
 const reset=()=>{setSearch('');setParams({})};
 return <><section className="hero"><p className="eyebrow">ПЛАНИРУЙ СВОЙ ДОСУГ</p><h1>Город <em>звучит.</em><br/>Будь в центре событий.</h1><p>Концерты, выставки, лекции и встречи — выбери своё следующее впечатление.</p></section>
 <div className="section-head"><div><p className="eyebrow">КАЛЕНДАРЬ СОБЫТИЙ</p><h2>Афиша мероприятий</h2></div><span className="count">{filtered.length} событий</span></div>
 <div className="filters"><label className="search">⌕ <input aria-label="Поиск по названию" placeholder="Найти мероприятие..." value={search} onChange={e=>setSearch(e.target.value)}/></label>
 <label>Период<select value={period} onChange={e=>update('period',e.target.value)}><option value="all">Всё время</option><option value="today">Сегодня</option><option value="week">На этой неделе</option><option value="range">Свой диапазон</option></select></label>
 <label>Цена<select value={price} onChange={e=>update('price',e.target.value)}><option value="any">Любая</option><option value="free">Бесплатно</option><option value="500">До 500 ₽</option><option value="1000">До 1000 ₽</option></select></label>
 <label>Сортировка<select value={sort} onChange={e=>update('sort',e.target.value)}><option value="date">По дате</option><option value="price">По цене</option></select></label>
 {period==='range'&&<><label>С даты<input type="date" value={params.get('from')||''} onChange={e=>update('from',e.target.value)}/></label><label>По дату<input type="date" value={params.get('to')||''} onChange={e=>update('to',e.target.value)}/></label></>}
 </div><div className="chips"><span>Категории</span>{cats.map(c=><label className={'chip '+(selected.includes(c)?'active':'')} key={c}><input type="checkbox" checked={selected.includes(c)} onChange={e=>update('category',e.target.checked?[...selected,c]:selected.filter(x=>x!==c))}/>{c}</label>)}</div>
 {filtered.length?<div className="grid">{filtered.map(e=><EventCard key={e.id} e={e}/>)}</div>:<Empty title="Ничего не найдено" action={<button className="btn" onClick={reset}>Сбросить фильтры</button>}/>}</>
}
function EventCard({e}){return <Link className="event-card" to={`/event/${e.id}`}><div className="cover"><img src={e.image} alt={`Иллюстрация: ${e.title}`} loading="lazy"/><span className="tag">{e.category}</span></div><div className="card-body"><p className="date">{dateFmt(e.date)}</p><h3>{e.title}</h3><p className="venue">⌖ {e.venue}</p><div className="card-bottom"><strong>{money(e.price)}</strong><span>Подробнее ↗</span></div></div></Link>}
function EventPage({events,favs,toggleFav,addReg}){
 const {id}=useParams(),e=events.find(x=>x.id===Number(id));
 if(!e)return <Empty title={events.length?'Мероприятие не найдено':'Загружаем мероприятие…'} action={<Link className="btn" to="/">К афише</Link>}/>;
 return <><Link className="back" to="/">← Назад к афише</Link><article className="detail"><img className="detail-img" src={e.image} alt={e.title}/><div className="detail-info"><span className="tag">{e.category}</span><p className="date">{dateFmt(e.date)}</p><h1>{e.title}</h1><p className="venue">⌖ {e.venue}</p><h2>{money(e.price)}</h2><p className="seats">Осталось мест: {e.seats_left}</p><button className="btn secondary" onClick={()=>toggleFav(e.id)}>{favs.includes(e.id)?'♥ В избранном':'♡ В избранное'}</button><a className="btn calendar" href={icsUrl(e)} download={`event-${e.id}.ics`}>＋ В календарь .ics</a></div></article><section className="description"><p className="eyebrow">О МЕРОПРИЯТИИ</p>{e.description.map((p,i)=><p key={i}>{p}</p>)}</section><RegistrationForm event={e} addReg={addReg}/></>
}
function icsUrl(e){const fmt=s=>new Date(s).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');const start=fmt(e.date),end=fmt(new Date(new Date(e.date).getTime()+2*3600000));const body=`BEGIN:VCALENDAR\\nVERSION:2.0\\nPRODID:-//Afisha City//RU\\nBEGIN:VEVENT\\nUID:${e.id}@afisha.local\\nDTSTAMP:${fmt(new Date())}\\nDTSTART:${start}\\nDTEND:${end}\\nSUMMARY:${e.title}\\nLOCATION:${e.venue}\\nDESCRIPTION:${e.description.join(' ')}\\nEND:VEVENT\\nEND:VCALENDAR`;return 'data:text/calendar;charset=utf-8,'+encodeURIComponent(body)}
function RegistrationForm({event,addReg}){
 const [v,setV]=useState({name:'',phone:'',email:'',seats:'1',agree:false}),[touched,setTouched]=useState({}),[done,setDone]=useState(false);
 const phoneMask=x=>{let n=x.replace(/\D/g,'');if(n.startsWith('8'))n='7'+n.slice(1);if(!n.startsWith('7'))n='7'+n;n=n.slice(0,11);return '+7 '+(n.slice(1,4))+(n.length>4?' '+n.slice(4,7):'')+(n.length>7?'-'+n.slice(7,9):'')+(n.length>9?'-'+n.slice(9,11):'')};
 const errors={name:v.name.trim().length<2||v.name.trim().length>50?'Введите имя от 2 до 50 символов':'',phone:/^\+7 \d{3} \d{3}-\d{2}-\d{2}$/.test(v.phone)?'':'Формат: +7 XXX XXX-XX-XX',email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)?'':'Введите корректный email',seats:Number(v.seats)<1||Number(v.seats)>5||Number(v.seats)>event.seats_left?'Доступно от 1 до '+Math.min(5,event.seats_left)+' мест':'',agree:v.agree?'':'Необходимо согласие на обработку данных'};
 const change=(k,x)=>setV(s=>({...s,[k]:x}));
 const submit=e=>{e.preventDefault();setTouched({name:true,phone:true,email:true,seats:true,agree:true});if(Object.values(errors).some(Boolean))return;addReg({id:Date.now(),eventId:event.id,eventTitle:event.title,name:v.name,phone:v.phone,email:v.email,seats:Number(v.seats),created:new Date().toISOString()});setDone(true)};
 if(done)return <div className="success"><div>✓</div><h2>Вы зарегистрированы!</h2><p>Запись сохранена на этом устройстве.</p><Link className="btn" to="/registrations">Мои регистрации</Link></div>;
 return <section className="form-section"><p className="eyebrow">УЧАСТИЕ В СОБЫТИИ</p><h2>Регистрация</h2><form onSubmit={submit} noValidate>
 {['name','phone','email','seats'].map(k=><label className="field" key={k}>{({name:'Ваше имя',phone:'Телефон',email:'Email',seats:'Количество мест'})[k]}{k==='seats'?<input type="number" min="1" max={Math.min(5,event.seats_left)} value={v[k]} onBlur={()=>setTouched(s=>({...s,[k]:true}))} onChange={e=>change(k,e.target.value)}/>:<input value={v[k]} placeholder={k==='phone'?'+7 900 000-00-00':''} onBlur={()=>setTouched(s=>({...s,[k]:true}))} onChange={e=>change(k,k==='phone'?phoneMask(e.target.value):e.target.value)}/>}{touched[k]&&errors[k]&&<small>{errors[k]}</small>}</label>)}
 <label className="agree"><input type="checkbox" checked={v.agree} onChange={e=>{change('agree',e.target.checked);setTouched(s=>({...s,agree:true}))}}/>Согласен(на) на обработку персональных данных</label>{touched.agree&&errors.agree&&<small>{errors.agree}</small>}<button className="btn" type="submit">Зарегистрироваться</button></form></section>
}
function Saved({title,ids,events}){const list=events.filter(e=>ids.includes(e.id));return <><Link className="back" to="/">← На главную</Link><h1>{title}</h1>{list.length?<div className="grid">{list.map(e=><EventCard key={e.id} e={e}/>)}</div>:<Empty title="В избранном пока пусто" action={<Link className="btn" to="/">Посмотреть афишу</Link>}/>}</>}
function Registrations({regs}){return <><Link className="back" to="/">← На главную</Link><h1>Мои регистрации</h1>{regs.length?<div className="registration-list">{regs.map(r=><div className="reg-card" key={r.id}><h3>{r.eventTitle}</h3><p>{r.name} · {r.seats} мест</p><p>{r.phone} · {r.email}</p><small>Запись: {new Date(r.created).toLocaleString('ru-RU')}</small></div>)}</div>:<Empty title="У вас пока нет регистраций" action={<Link className="btn" to="/">Выбрать мероприятие</Link>}/>}</>}
function Empty({title,action}){return <div className="empty"><div>⌕</div><h2>{title}</h2>{action}</div>}
export default App;
