import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const API = '/api/items';
const categories = ['All pieces', 'Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories'];
const photos = [
  'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1548126032-079a0fb0099d?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85',
];
const blank = { title: '', category: 'Tops', size: '', condition: 'Very good', price: '', description: '', imageUrl: '' };

function App() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All pieces');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('newest');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [toast, setToast] = useState('');

  async function loadItems() {
    setLoading(true);
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error('API unavailable');
      setItems(await res.json());
      setConnected(true);
    } catch {
      setConnected(false);
      setError('Could not reach ReWear. Start the server and check its MongoDB connection.');
    } finally { setLoading(false); }
  }
  useEffect(() => { loadItems(); }, []);

  const shown = useMemo(() => items.filter(item => {
    const categoryMatch = category === 'All pieces' || item.category === category;
    const searchable = `${item.title} ${item.description} ${item.category} ${item.size}`.toLowerCase();
    return categoryMatch && searchable.includes(query.toLowerCase());
  }).sort((a, b) => sort === 'price-low' ? a.price - b.price : sort === 'price-high' ? b.price - a.price : new Date(b.createdAt) - new Date(a.createdAt)), [items, category, query, sort]);

  const notify = message => { setToast(message); window.setTimeout(() => setToast(''), 2800); };
  async function submit(event) {
    event.preventDefault(); setError('');
    try {
      const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, price: Number(form.price) }) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'Could not save this piece.');
      setItems(current => [body, ...current]); setModal(false); setForm(blank); notify('Your piece is now in the circle.');
    } catch (err) { setError(err.message || 'Could not connect to ReWear.'); }
  }
  async function removeItem(id) {
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setItems(current => current.filter(item => item._id !== id)); notify('Listing removed.');
    } catch { notify('Could not remove this listing.'); }
  }

  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#top"><span className="brand-mark">r.</span><span>rewear<span className="brand-dot">.</span></span></a><nav><a className="active" href="#discover">Discover</a><a href="#about">Our idea</a></nav><div className="top-actions"><span className={`status ${connected ? 'online' : ''}`}><i />{connected ? 'Live collection' : 'Connecting'}</span><button className="button button-dark button-small" onClick={() => { setError(''); setModal(true); }}>＋&nbsp; List a piece</button></div></header>
    <main id="top">
      <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line" /> GOOD CLOTHES, GO AROUND</div><h1>Wear it.<br /><em>Love it again.</em></h1><p className="hero-description">A thoughtful little corner for the clothes that still have stories to tell. Find your next favorite, already loved.</p><div className="hero-actions"><a className="button button-dark" href="#discover">Explore the collection <span>↗</span></a><span className="hero-note"><span className="note-spark">✳</span> better for your closet<br />and the planet</span></div><div className="hero-stat"><strong>{items.length}</strong><span>pieces ready for<br />their next chapter</span><span className="stat-divider" /><strong>∞</strong><span>stories started<br />and counting</span></div></div><div className="hero-art"><div className="hero-image" role="img" aria-label="A curated secondhand wardrobe" /><div className="hero-sticker"><span>GOOD<br />THINGS<br /><i>REPEAT</i></span><b>↻</b></div><div className="image-caption"><span>01 — THE WELL-LOVED EDIT</span><span>Curated with care, worn with joy</span></div><div className="hero-side-label">A CIRCULAR WAY TO GET DRESSED · EST. 2024</div></div></section>
      <div className="ticker"><span>✳ MAKE ROOM FOR SOMETHING GOOD</span><i>✳</i><span>GIVE GREAT CLOTHES ANOTHER GO</span><i>✳</i><span>FIND YOUR FOREVER FAVORITE</span></div>
      <section className="collection" id="discover"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> THE GOOD STUFF</div><h2>Find your <em>next thing.</em></h2><p>One-of-a-kind finds, ready to make themselves at home.</p></div><button className="text-link" onClick={() => { setCategory('All pieces'); setQuery(''); }}>See everything <span>↗</span></button></div>
        <div className="toolbar"><div className="category-tabs">{categories.map(c => <button key={c} className={category === c ? 'selected' : ''} onClick={() => setCategory(c)}>{c}</button>)}</div><div className="collection-controls"><label className="search"><span>⌕</span><input aria-label="Search pieces" placeholder="Find something..." value={query} onChange={e => setQuery(e.target.value)} /><kbd>⌘ K</kbd></label><select aria-label="Sort listings" value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Recently added</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></div></div>
        <div className="results-note"><span>{loading ? 'Finding the good stuff…' : `${shown.length} ${shown.length === 1 ? 'piece' : 'pieces'} to fall for`}</span><span className="live-label"><i /> {connected ? 'Updated just now' : 'Waiting for the API'}</span></div>
        {error && !modal && <div className="connection-error" role="alert">{error}<button onClick={loadItems}>Try again ↻</button></div>}
        <div className="product-grid">{shown.map((item, index) => <article className="product-card" key={item._id}><div className={`product-image image-tone-${index % 4}`}><img src={item.imageUrl || photos[index % photos.length]} alt={item.title} loading="lazy"/><span className="condition-pill">{item.condition}</span><span className="image-index">RW — {String(index + 1).padStart(2, '0')}</span></div><div className="product-info"><div><span className="product-category">{item.category} <span>·</span> Size {item.size}</span><h3>{item.title}</h3></div><strong className="price">${Number(item.price || 0).toFixed(0)}</strong></div><p className="product-description">{item.description || 'A good find, ready for a new chapter.'}</p><div className="product-footer"><span>♡&nbsp; GOOD FINDS, CIRCULATED</span><button onClick={() => removeItem(item._id)}>Remove <span>×</span></button></div></article>)}</div>
        {!loading && connected && shown.length === 0 && <div className="empty-state"><span>✳</span><h3>{items.length ? 'No pieces found just yet.' : 'Your collection starts here.'}</h3><p>{items.length ? 'Try another search or category. The good stuff is out there.' : 'Give a well-loved piece a fresh start by adding the first listing.'}</p><button className="button button-dark" onClick={() => { setForm(blank); setError(''); setModal(true); }}>List a piece</button></div>}
      </section>
      <section className="manifesto" id="about"><div className="manifesto-flower">✳</div><div className="eyebrow"><span className="eyebrow-line" /> A LITTLE MORE CIRCULAR</div><h2>Style has a <em>second life.</em></h2><p>We believe getting dressed should feel good in every way. ReWear brings thoughtful finds and good people together, one well-loved piece at a time.</p><a href="#discover" className="manifesto-link">Get to know the collection <span>↗</span></a><div className="manifesto-bottom"><span>LESS NEW. MORE YOU.</span><span>GOOD CLOTHES KEEP GOING →</span></div></section>
    </main><footer><a className="brand" href="#top"><span className="brand-mark">r.</span><span>rewear<span className="brand-dot">.</span></span></a><span>Worn with love. Ready for more.</span><span>MADE FOR ANOTHER ROUND&nbsp; ↗</span></footer>
    {modal && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(false); }}><div className="listing-modal"><button className="modal-close" aria-label="Close" onClick={() => setModal(false)}>×</button><div className="eyebrow"><span className="eyebrow-line" /> PASS IT ALONG</div><h2>List a <em>good thing.</em></h2><p className="modal-sub">Give a favorite piece a fresh start.</p><form onSubmit={submit} className="listing-form"><label className="wide">Piece name<input required minLength="3" maxLength="80" placeholder="The jacket you always reach for" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></label><label>Category<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{categories.slice(1).map(c => <option key={c}>{c}</option>)}</select></label><label>Size<input required maxLength="20" placeholder="M, 28, one size…" value={form.size} onChange={e => setForm({ ...form, size: e.target.value })} /></label><label>Condition<select value={form.condition} onChange={e => setForm({ ...form, condition: e.target.value })}>{['Like new', 'Very good', 'Good', 'Fair'].map(c => <option key={c}>{c}</option>)}</select></label><label>Price · USD<input required type="number" min="1" max="99999" placeholder="28" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></label><label className="wide">A little about it<textarea maxLength="500" placeholder="What makes this piece special?" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label><label className="wide">Photo URL <span className="optional">optional</span><input type="url" placeholder="https://…" value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} /></label>{error && <p className="form-error wide" role="alert">{error}</p>}<button className="button button-dark submit-button wide">Add to the collection <span>↗</span></button></form></div></div>}
    {toast && <div className="toast" role="status">✳ &nbsp;{toast}</div>}
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
