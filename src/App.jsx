import { useState } from 'react';
import PdfEditor from './PdfEditor.jsx';

const pioneers = [
  { name: '开拓者', field: '探索未知', motto: '路，是走出来的。' },
  { name: '创造者', field: '科技创新', motto: '把想法变成现实。' },
  { name: '引领者', field: '时代变革', motto: '第一个吃螃蟹的人。' },
];

export default function App() {
  const [tab, setTab] = useState('home');
  return (
    <main className="page">
      <header className="hero">
        <p className="version">版本 0.0.2</p>
        <h1>先驱者</h1>
        <p className="subtitle">向每一个敢于走在前面的人致敬。</p>
      </header>
      <nav className="tabs">
        <button className={tab === 'home' ? 'active' : ''} onClick={() => setTab('home')}>首页</button>
        <button className={tab === 'pdf' ? 'active' : ''} onClick={() => setTab('pdf')}>PDF 修改器</button>
      </nav>
      {tab === 'home' ? (
        <section className="grid">
          {pioneers.map((person) => (
            <article className="card" key={person.name}>
              <h2>{person.name}</h2>
              <p className="field">{person.field}</p>
              <p>{person.motto}</p>
            </article>
          ))}
        </section>
      ) : (
        <PdfEditor />
      )}
      <footer>先驱者 · React + Vite</footer>
    </main>
  );
}
