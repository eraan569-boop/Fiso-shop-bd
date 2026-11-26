import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search, ShoppingBag, Heart, MessageCircle, UserRound, Home, Plus,
  ChevronRight, ChevronLeft, ArrowLeft, X, Send, Package, LogOut,
  ImagePlus, Trash2, CheckCheck, Menu
} from "lucide-react";

const STORE_KEY = "fiso-store-v1";
const money = n => "৳" + Number(n || 0).toLocaleString("en-BD");
const seed = [
  {id:"p1",title:"Premium Wireless Headphones",price:2490,original:3490,category:"Electronics",stock:24,sold:128,rating:4.8,images:["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1000"],specs:[["Connectivity","Bluetooth 5.3"],["Battery","30 hours"]],description:"Immersive sound, comfortable fit, and all-day battery life."},
  {id:"p2",title:"Minimal Everyday Backpack",price:1850,original:2200,category:"Fashion",stock:16,sold:76,rating:4.7,images:["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1000"],specs:[["Material","Water-resistant fabric"],["Capacity","20 litres"]],description:"A versatile backpack for school, work, and everyday adventures."},
  {id:"p3",title:"Modern Ceramic Coffee Set",price:1250,original:1500,category:"Home",stock:30,sold:43,rating:4.9,images:["https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=1000"],specs:[["Material","Ceramic"],["Pieces","4"]],description:"A simple, elegant coffee set for slow mornings."},
  {id:"p4",title:"Classic Everyday Sneakers",price:2950,original:3800,category:"Fashion",stock:12,sold:91,rating:4.6,images:["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1000"],specs:[["Upper","Synthetic leather"],["Sole","Rubber"]],description:"Comfortable everyday sneakers with a clean, timeless design."}
];
function read() { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; } }
function Glass({children,className="",...props}) { return <div className={`glass ${className}`} {...props}>{children}</div>; }
function Btn({children,className="",...props}) { return <button className={`btn ${className}`} {...props}>{children}</button>; }

function ProductCard({p,open,liked,toggle,add}) {
  const discount = p.original > p.price ? Math.round((1-p.price/p.original)*100) : 0;
  return <motion.article layout whileHover={{y:-5}} className="product-card">
    <div className="product-photo" onClick={open}>
      <img src={p.images?.[0]} alt={p.title} loading="lazy"/>
      {discount>0 && <span className="discount">-{discount}%</span>}
      <button className="heart" onClick={e=>{e.stopPropagation();toggle();}} aria-label="Wishlist"><Heart size={18} fill={liked?"#fb7185":"none"} color={liked?"#fb7185":"currentColor"}/></button>
      <button className="quick-add" onClick={e=>{e.stopPropagation();add();}}><Plus size={16}/> Add</button>
    </div>
    <div className="product-copy" onClick={open}>
      <small>{p.category}</small><h3>{p.title}</h3>
      <div className="price-line"><b>{money(p.price)}</b>{p.original>p.price&&<del>{money(p.original)}</del>}</div>
      <div className="product-meta"><span>★ {p.rating||"New"}</span><span>{p.sold||0} sold</span></div>
    </div>
  </motion.article>;
}

export default function App() {
  const [data,setData] = useState(()=>({products:seed,cart:[],wishlist:[],orders:[],chats:[],address:"Dhaka, Bangladesh",...read()}));
  const [role,setRole] = useState("");
  const [page,setPage] = useState("home");
  const [category,setCategory] = useState("All");
  const [search,setSearch] = useState("");
  const [product,setProduct] = useState(null);
  const [modal,setModal] = useState(false);
  const [imageIndex,setImageIndex] = useState(0);
  const [zoom,setZoom] = useState(false);
  const [chatProduct,setChatProduct] = useState(null);
  const [message,setMessage] = useState("");
  const [typing,setTyping] = useState(false);
  const [mobileMenu,setMobileMenu] = useState(false);
  const [bannerIndex,setBannerIndex] = useState(0);
  const [reviewText,setReviewText] = useState("");
  const [reviewRating,setReviewRating] = useState(5);
  const [reviewProduct,setReviewProduct] = useState(null);
  const [form,setForm] = useState({title:"",price:"",original:"",category:"Electronics",stock:"",description:"",images:[],specs:[["",""]]});
  const fileRef = React.useRef(null);

  useEffect(()=>{localStorage.setItem(STORE_KEY,JSON.stringify(data));},[data]);
  const update=(k,v)=>setData(d=>({...d,[k]:v}));
  const categories=["All","Electronics","Fashion","Home","Beauty","Sports"];
  const visible=useMemo(()=>data.products.filter(p=>(category==="All"||p.category===category)&&p.title.toLowerCase().includes(search.toLowerCase())),[data.products,category,search]);
  const cartCount=data.cart.reduce((n,x)=>n+x.qty,0);
  const cartTotal=data.cart.reduce((n,x)=>n+x.price*x.qty,0);
  const add=p=>setData(d=>({...d,cart:d.cart.some(x=>x.id===p.id)?d.cart.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x):[...d.cart,{...p,qty:1}]}));
  const like=id=>update("wishlist",data.wishlist.includes(id)?data.wishlist.filter(x=>x!==id):[...data.wishlist,id]);
  const open=p=>{setProduct(p);setImageIndex(0);setPage("detail");};
  const chat=p=>{setChatProduct(p||null);setPage("chat");};
  const send=(text=message)=>{
    if(!text.trim())return;
    update("chats",[...data.chats,{id:Date.now(),from:"user",text,time:Date.now()}]);setMessage("");setTyping(true);
    setTimeout(()=>{setTyping(false);setData(d=>({...d,chats:[...d.chats,{id:Date.now(),from:"seller",text:"Thanks for contacting Fiso Store! Yes, we're here to help. 😊",time:Date.now()}]}));},1100);
  };
  const upload=files=>[...files].slice(0,12-form.images.length).forEach(file=>{
    if(!file.type.startsWith("image/"))return;
    const reader=new FileReader();reader.onload=()=>setForm(f=>({...f,images:[...f.images,reader.result]}));reader.readAsDataURL(file);
  });
  const publish=e=>{
    e.preventDefault();if(!form.title||!form.price)return;
    const p={...form,id:crypto.randomUUID?.()||String(Date.now()),price:+form.price,original:+(form.original||form.price),stock:+form.stock||0,sold:0,rating:0,images:form.images.length?form.images:["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1000"],specs:form.specs.filter(s=>s[0]&&s[1]).map(s=>({key:s[0],value:s[1]}))};
    update("products",[p,...data.products]);setForm({title:"",price:"",original:"",category:"Electronics",stock:"",description:"",images:[],specs:[["",""]]});setModal(false);setPage("home");
  };
  const checkout=()=>{
    if(!data.cart.length)return;
    update("orders",[{id:"FS-"+String(Date.now()).slice(-6),items:data.cart,total:cartTotal,status:"Order placed",date:new Date().toLocaleDateString()},...data.orders]);
    update("cart",[]);setPage("profile");
  };

  if(!role)return <main className="login-screen"><div className="mesh mesh-a"/><div className="mesh mesh-b"/>
    <motion.div className="login-card glass" initial={{opacity:0,scale:.94,y:20}} animate={{opacity:1,scale:1,y:0}}>
      <div className="brand-mark">F</div><small> A BETTER WAY TO SHOP </small>
      <h1>Welcome to<br/><em>Fiso Store.</em></h1><p>Discover something extraordinary.</p>
      <div className="role-switch"><button onClick={()=>setRole("customer")}>Customer</button><button onClick={()=>setRole("admin")}>Admin / Seller</button></div>
      <small className="hint">Choose a demo role to enter.</small>
    </motion.div>
  </main>;

  const admin=role==="admin";
  return <div className="app-shell">
    <header className="topbar glass">
      <button className="brand" onClick={()=>setPage("home")}><span className="brand-mark mini">F</span> fiso<span className="brand-light"> store</span></button>
      <label className="search"><Search size={18}/><input placeholder="Search products..." value={search} onChange={e=>setSearch(e.target.value)}/></label>
      <nav className="desktop-links"><button onClick={()=>setPage("home")}>Discover</button><button onClick={()=>setPage("chat")}>Messages</button><button onClick={()=>setPage("profile")}>Profile</button></nav>
      <button className="icon-btn" onClick={()=>setPage("cart")}><ShoppingBag/>{cartCount>0&&<i>{cartCount}</i>}</button>
      <button className="icon-btn mobile-only" onClick={()=>setMobileMenu(!mobileMenu)}><Menu/></button>
    </header>
    {mobileMenu&&<Glass className="mobile-menu"><button onClick={()=>setPage("home")}>Discover</button><button onClick={()=>setPage("chat")}>Messages</button><button onClick={()=>setPage("profile")}>Profile</button></Glass>}

    <main className="layout">
      {page==="home"&&<><aside className="sidebar glass"><small>EXPLORE</small><h2>Find your<br/>next favorite.</h2>{categories.map(c=><button className={category===c?"category active":"category"} key={c} onClick={()=>setCategory(c)}>{c}<ChevronRight size={16}/></button>)}<div className="sidebar-promo">✦<b>Curated for you</b><p>Discover products made for everyday living.</p></div></aside>
        <section className="storefront"><div className="hero glass" onTouchStart={e=>window.__fisoTouchX=e.touches[0].clientX} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-(window.__fisoTouchX||0);if(Math.abs(dx)>45)setBannerIndex(i=>(i+(dx<0?1:2))%3);}}>
            <AnimatePresence mode="wait"><motion.div key={bannerIndex} className="hero-copy" initial={{opacity:0,x:24}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-18}} transition={{duration:.28,ease:"easeOut"}}>
              <small>{["THE EVERYDAY EDIT","FISO SELECTS","A LITTLE MORE YOU"][bannerIndex]}</small>
              <h1>{[<>Good finds.<br/><em>Better living.</em></>,<>Small things.<br/><em>Big delight.</em></>,<>Find your<br/><em>new favorite.</em></>][bannerIndex]}</h1>
              <p>{["Thoughtful products, delightful prices.","A fresh collection for everyday moments.","Discover something that feels just right."][bannerIndex]}</p>
              <Btn onClick={()=>setCategory("All")}>Explore collection <ChevronRight size={16}/></Btn>
            </motion.div></AnimatePresence>
            <div className="hero-orb">{["F","✦","✧"][bannerIndex]}</div>
            <button className="banner-arrow banner-prev" aria-label="Previous banner" onClick={()=>setBannerIndex(i=>(i+2)%3)}><ChevronLeft size={19}/></button>
            <button className="banner-arrow banner-next" aria-label="Next banner" onClick={()=>setBannerIndex(i=>(i+1)%3)}><ChevronRight size={19}/></button>
            <div className="banner-dots">{[0,1,2].map(i=><button aria-label={`Banner ${i+1}`} className={bannerIndex===i?"active-dot":""} key={i} onClick={()=>setBannerIndex(i)}/>)}</div>
          </div>
          <div className="category-pills">{categories.map(c=><button className={category===c?"chosen":""} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div>
          <div className="section-heading"><div><small>THE COLLECTION</small><h2>{category==="All"?"Discover products":category}</h2></div><span>{visible.length} items</span></div>
          <div className="product-grid">{visible.map(p=><ProductCard key={p.id} p={p} open={()=>open(p)} liked={data.wishlist.includes(p.id)} toggle={()=>like(p.id)} add={()=>add(p)}/>)}</div>
        </section></>}

      {page==="detail"&&product&&<section className="detail-page"><button className="back-link" onClick={()=>setPage("home")}><ArrowLeft size={18}/> Back to store</button><div className="detail-grid">
        <div><div className="gallery glass" onTouchStart={e=>window.__fisoGalleryX=e.touches[0].clientX} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-(window.__fisoGalleryX||0);if(Math.abs(dx)>45)setImageIndex(i=>Math.max(0,Math.min(product.images.length-1,i+(dx<0?1:-1))));}}><img src={product.images[imageIndex]} onClick={()=>setZoom(true)} alt={product.title}/><span className="image-count">{imageIndex+1}/{product.images.length}</span>{product.images.length>1&&<><button className="gallery-arrow prev" onClick={()=>setImageIndex(i=>Math.max(0,i-1))}><ChevronLeft/></button><button className="gallery-arrow next" onClick={()=>setImageIndex(i=>Math.min(product.images.length-1,i+1))}><ChevronRight/></button></>}</div><div className="thumb-strip">{product.images.map((im,i)=><button className={i===imageIndex?"thumb selected-thumb":"thumb"} key={i} onClick={()=>setImageIndex(i)}><img src={im}/></button>)}</div></div>
        <Glass className="detail-info"><small>{product.category}</small><h1>{product.title}</h1><p>★ {product.rating||"New"} · {product.sold||0} sold</p><div className="detail-price">{money(product.price)} {product.original>product.price&&<del>{money(product.original)}</del>}</div><p className="in-stock">✓ {product.stock>0?"In stock":"Check availability"}</p><p>{product.description}</p><h3>Specifications</h3><div className="spec-table">{(product.specs||[]).map((s,i)=><div key={i}><span>{Array.isArray(s)?s[0]:s.key}</span><b>{Array.isArray(s)?s[1]:s.value}</b></div>)}</div><div className="detail-actions"><Btn onClick={()=>chat(product)}><MessageCircle size={17}/> Chat Now</Btn><Btn className="secondary" onClick={()=>add(product)}><ShoppingBag size={17}/> Add to Cart</Btn><Btn className="primary" onClick={()=>{add(product);setPage("cart");}}>Buy Now</Btn></div>
        <div className="reviews-section"><div className="reviews-title"><h3>Ratings & Reviews</h3><span>★ {product.rating||"New"} <small>({(product.reviews||[]).length} reviews)</small></span></div>
          <form className="review-form" onSubmit={e=>{e.preventDefault();if(!reviewText.trim())return;const next={name:admin?"Fiso Seller":"Customer",rating:reviewRating,text:reviewText.trim(),date:new Date().toLocaleDateString()};const reviews=[...(product.reviews||[]),next];const avg=reviews.reduce((a,r)=>a+r.rating,0)/reviews.length;const updated={...product,reviews,rating:avg.toFixed(1)};update("products",data.products.map(p=>p.id===product.id?updated:p));setProduct(updated);setReviewText("");setReviewProduct(product.id);}}>
            <label>Your rating</label><div className="rating-picker">{[1,2,3,4,5].map(n=><button type="button" key={n} aria-label={`${n} stars`} onClick={()=>setReviewRating(n)} className={n<=reviewRating?"star-on":"star-off"}>★</button>)}</div>
            <textarea value={reviewText} onChange={e=>setReviewText(e.target.value)} placeholder="Share your thoughts about this product…" rows="3"/>
            <Btn className="primary" type="submit">Submit review</Btn>
          </form>
          {(product.reviews||[]).length===0?<p className="muted">No reviews yet. Be the first to share your experience.</p>:(product.reviews||[]).map((r,i)=><div className="review-item" key={i}><div className="review-head"><b>{r.name||"Customer"}</b><span>{"★".repeat(r.rating)}<small> {r.date||""}</small></span></div><p>{r.text}</p></div>))}
        </div></Glass>
      </div></section>}

      {page==="cart"&&<section className="panel glass"><button className="back-link" onClick={()=>setPage("home")}><ArrowLeft/> Continue shopping</button><h1>Your bag <span className="muted">({cartCount})</span></h1>{!data.cart.length?<p>Your cart is waiting for something good.</p>:<div className="cart-layout"><div>{data.cart.map(item=><div className="cart-item" key={item.id}><img src={item.images[0]}/><div><b>{item.title}</b><strong>{money(item.price)}</strong><div className="qty"><button onClick={()=>update("cart",data.cart.map(x=>x.id===item.id?{...x,qty:Math.max(1,x.qty-1)}:x))}>−</button>{item.qty}<button onClick={()=>add(item)}>+</button><button onClick={()=>update("cart",data.cart.filter(x=>x.id!==item.id))}><Trash2 size={15}/></button></div></div></div>)}</div><Glass className="summary"><h3>Order summary</h3><p>Subtotal <b>{money(cartTotal)}</b></p><p>Delivery <span>Calculated later</span></p><hr/><h3>Total {money(cartTotal)}</h3><Btn className="primary full" onClick={checkout}>Place demo order</Btn><small>No payment will be collected.</small></Glass></div>}</section>}

      {page==="profile"&&<section className="panel glass"><small>YOUR ACCOUNT</small><h1>Your profile</h1><div className="profile-top"><div className="avatar">{admin?"S":"C"}</div><div><h2>{admin?"Fiso Seller":"Fiso Customer"}</h2><span className="role-badge">{admin?"Admin / Seller":"Customer"}</span></div></div><div className="profile-grid"><Glass><h3>Shipping address</h3><p>{data.address}</p><Btn className="secondary" onClick={()=>{const a=prompt("Shipping address",data.address);if(a)update("address",a);}}>Edit address</Btn></Glass><Glass><h3>Account mode</h3><p>Switch between shopping and selling.</p><Btn className="secondary" onClick={()=>setRole(admin?"customer":"admin")}>Switch to {admin?"Customer":"Admin"} mode</Btn></Glass></div><h2 className="subheading">Order history</h2>{data.orders.length?data.orders.map(o=><Glass className="order-card" key={o.id}><b>Order {o.id}</b><span className="status">{o.status}</span><p>{o.date} · {o.items.length} items · {money(o.total)}</p><div className="timeline">✓ Placed　○ Processing　○ Delivered</div></Glass>):<p className="muted">Your orders will appear here.</p>}<h2 className="subheading">Wishlist</h2><div className="product-grid">{data.products.filter(p=>data.wishlist.includes(p.id)).map(p=><ProductCard key={p.id} p={p} open={()=>open(p)} liked toggle={()=>like(p.id)} add={()=>add(p)}/>)}</div><Btn className="secondary" onClick={()=>setRole("")}><LogOut size={16}/> Log out</Btn></section>}

      {page==="chat"&&<section className="chat-workspace glass"><aside className="conversation-list"><h2>Messages</h2><div className="conversation"><div className="avatar">F</div><div><b>Fiso Store Admin</b><p>How can we help?</p></div><i className="online-dot"/></div></aside><div className="chat-main"><div className="chat-heading"><div className="avatar">F</div><div><b>Fiso Store Admin</b><p><i className="online-dot"/> Online</p></div></div><div className="chat-messages">{chatProduct&&<div className="chat-product"><img src={chatProduct.images[0]}/><div><small>PRODUCT ENQUIRY</small><b>{chatProduct.title}</b><strong>{money(chatProduct.price)}</strong></div></div>}<div className="bubble seller-bubble">Hello! Welcome to Fiso Store. How can we help you today?</div>{data.chats.map(m=><div key={m.id} className={`bubble ${m.from==="user"?"user-bubble":"seller-bubble"}`}>{m.text}<small>{new Date(m.time).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})} {m.from==="user"&&"✓✓"}</small></div>)}{typing&&<p className="typing">Admin is typing...</p>}</div><div className="quick-replies">{["Is this available?","Best price?","Delivery time in Dhaka?"].map(t=><button key={t} onClick={()=>send(t)}>{t}</button>)}</div><form className="chat-input" onSubmit={e=>{e.preventDefault();send();}}><input value={message} onChange={e=>setMessage(e.target.value)} placeholder="Write a message..."/><Btn><Send size={17}/></Btn></form></div></section>}
    </main>

    <nav className="bottom-nav glass"><button onClick={()=>setPage("home")}><Home/><span>Home</span></button><button onClick={()=>setPage("cart")}><ShoppingBag/><span>Cart</span>{cartCount>0&&<i>{cartCount}</i>}</button>{admin&&<button className="nav-plus" onClick={()=>setModal(true)}><Plus/></button>}<button onClick={()=>setPage("chat")}><MessageCircle/><span>Chat</span></button><button onClick={()=>setPage("profile")}><UserRound/><span>Profile</span></button></nav>

    <AnimatePresence>{modal&&admin&&<motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setModal(false)}><motion.form className="studio glass" initial={{y:30,opacity:0}} animate={{y:0,opacity:1}} exit={{y:30,opacity:0}} onClick={e=>e.stopPropagation()} onSubmit={publish}>
      <div className="studio-heading"><div><small>SELLER STUDIO</small><h2>Add a product</h2></div><button type="button" onClick={()=>setModal(false)}><X/></button></div>
      <label>Product photos <span>{form.images.length}/12</span></label><div className="upload-grid">{form.images.map((im,i)=><div className="upload-thumb" key={i}><img src={im}/><button type="button" onClick={()=>setForm(f=>({...f,images:f.images.filter((_,n)=>n!==i)}))}><X size={13}/></button></div>)}{form.images.length<12&&<button type="button" className="upload-button" onClick={()=>fileRef.current?.click()}><ImagePlus/><span>Add photos</span></button>}</div><input ref={fileRef} hidden type="file" accept="image/*" multiple onChange={e=>upload(e.target.files)}/><small>First photo is the cover image.</small>
      <label>Product title</label><input required value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}/>
      <div className="form-row"><div><label>Price (৳)</label><input required type="number" min="0" value={form.price} onChange={e=>setForm(f=>({...f,price:e.target.value}))}/></div><div><label>Original price (৳)</label><input type="number" min="0" value={form.original} onChange={e=>setForm(f=>({...f,original:e.target.value}))}/></div></div>
      <div className="form-row"><div><label>Category</label><select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>{categories.filter(c=>c!=="All").map(c=><option key={c}>{c}</option>)}</select></div><div><label>Stock quantity</label><input type="number" min="0" value={form.stock} onChange={e=>setForm(f=>({...f,stock:e.target.value}))}/></div></div>
      <label>Description</label><textarea rows="3" value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))}/>
      <label>Specifications</label>{form.specs.map((s,i)=><div className="form-row" key={i}><input placeholder="Specification" value={s[0]} onChange={e=>setForm(f=>({...f,specs:f.specs.map((x,n)=>n===i?[e.target.value,x[1]]:x)}))}/><input placeholder="Value" value={s[1]} onChange={e=>setForm(f=>({...f,specs:f.specs.map((x,n)=>n===i?[x[0],e.target.value]:x)}))}/><button type="button" onClick={()=>setForm(f=>({...f,specs:f.specs.filter((_,n)=>n!==i)}))}><Trash2 size={15}/></button></div>)}<Btn type="button" className="secondary" onClick={()=>setForm(f=>({...f,specs:[...f.specs,["",""]]}))}><Plus size={15}/> Add specification</Btn><Btn className="primary full" type="submit">Publish product</Btn>
    </motion.form></motion.div>}</AnimatePresence>
    <AnimatePresence>{zoom&&product&&<motion.div className="zoom-view" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setZoom(false)}><button><X/></button><img src={product.images[imageIndex]}/></motion.div>}</AnimatePresence>
  </div>;
}