import React, {useEffect, useState} from "react";
import { BookOpen, Skull, Scroll, Dice5 } from "lucide-react";
import { marked } from "marked";
import Fuse from "fuse.js";

const iconFor = (title) => {
  if (title.includes("Кланы")) return Skull;
  if (title.includes("Дисциплины")) return Scroll;
  if (title.includes("Правил") || title.includes("Правила")) return Dice5;
  return BookOpen;
}

function Sidebar({menu, onSelect, query, setQuery}){
  return (
    <aside className="sidebar">
      <div className="brand">Vampire: The Masquerade — 5e</div>
      <div className="search"><input placeholder="Поиск (введите слово и Enter)" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter') e.target.blur() }} /></div>
      <nav className="menu">
        {menu.map((sec, i)=>{
          const Icon = iconFor(sec.title);
          return (
            <details key={i} open>
              <summary><Icon size={16} /> {sec.title}</summary>
              <ul style={{listStyle:'none',paddingLeft:12}}>
                {sec.children.map((c)=>(
                  <li key={c.id}><button onClick={()=>onSelect(c.id)}>{c.title}</button></li>
                ))}
              </ul>
            </details>
          )
        })}
      </nav>
    </aside>
  )
}

export default function App(){
  const [menu, setMenu] = useState([]);
  const [flat, setFlat] = useState([]);
  const [selected, setSelected] = useState(null);
  const [html, setHtml] = useState("");
  const [meta, setMeta] = useState({});
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  useEffect(()=>{
    fetch('/content/content.json').then(r=>r.json()).then(data=>{
      setMenu(data);
      const flat = data.flatMap(m=>m.children);
      setFlat(flat);
      if(flat[0]) setSelected(flat[0].id);
    }).catch(e=>console.error(e));
  },[]);

  useEffect(()=>{ if(selected) loadArticle(selected); }, [selected]);

  useEffect(()=>{
    if(query.trim()===""){ setResults([]); return; }
    const items = flat.map(c=>({id:c.id,title:c.title,body:c.title}));
    const fuse = new Fuse(items, {keys:['title','body'],threshold:0.4});
    const r = fuse.search(query);
    setResults(r.map(x=>x.item));
  },[query, flat]);

  async function loadArticle(id){
    try{
      const res = await fetch(`/content/${id}.md`);
      if(!res.ok){ setHtml("Ошибка загрузки статьи"); return; }
      const text = await res.text();
      const m = text.match(/---\n([\s\S]*?)\n---\n([\s\S]*)/);
      let body = text; let meta = {};
      if(m){ meta = {}; const hdr = m[1]; body = m[2]; hdr.split("\n").forEach(line=>{ const p=line.split(":"); if(p.length>=2) meta[p[0].trim()]=p.slice(1).join(":").trim(); }); }
      setMeta(meta);
      const html = marked.parse(body);
      setHtml(html);
    }catch(e){ setHtml("Ошибка: "+e.message); }
  }

  return (
    <div className="app">
      <Sidebar menu={menu} onSelect={setSelected} query={query} setQuery={setQuery} />
      <div className="content">
        <div className="cover-bg"></div>
        <div className="container">
          <div className="card article">
            <h1>{meta.title || "Статья"}</h1>
            <div className="meta">Источник: {meta.sourcePageStart || ""}{meta.sourcePageEnd?`–${meta.sourcePageEnd}`:""}</div>
            <div dangerouslySetInnerHTML={{__html: html}}></div>
            {results.length>0 && (
              <div style={{marginTop:16}}>
                <h3>Результаты поиска</h3>
                <ul>{results.map(r=>(<li key={r.id}><button onClick={()=>setSelected(r.id)} style={{background:'none',border:'none',color:'#c00'}}>{r.title}</button></li>))}</ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}