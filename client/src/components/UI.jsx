import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, ShoppingBag, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
export const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n||0);
export function Button({children,variant='dark',...props}){return <button className={`btn btn-${variant}`} {...props}>{children}</button>}
export function ProductCard({product,index=0}){
 const {toggleWishlist,wishlist,addToCart}=useStore(); const liked=wishlist.some(p=>(p._id||p)===product._id);
 return <motion.article className="product-card" initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:index*.05,duration:.45}}>
  <div className="product-image"><Link to={`/products/${product._id}`}><img src={product.images?.[0]} alt={product.name}/></Link><button className={`heart-btn ${liked?'active':''}`} onClick={()=>toggleWishlist(product._id)} aria-label="Toggle wishlist"><Heart size={18} fill={liked?'currentColor':'none'}/></button>{product.stock<5&&<span className="stock-pill">Low stock</span>}</div>
  <div className="product-meta"><span>{product.category?.name||'Collection'}</span><span>{product.stock>0?'In stock':'Sold out'}</span></div>
  <Link className="product-name" to={`/products/${product._id}`}>{product.name}</Link>
  <div className="price-row"><strong>{money(product.price)}</strong>{product.compareAtPrice>product.price&&<del>{money(product.compareAtPrice)}</del>}<button disabled={!product.stock} onClick={()=>addToCart(product._id,1).catch(()=>{})} aria-label="Add to bag"><ShoppingBag size={17}/></button></div>
 </motion.article>
}
export function SectionHeading({eyebrow,title,copy,link}){return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{copy&&<p>{copy}</p>}</div>{link&&<Link className="text-link" to={link}>Explore all <ArrowUpRight size={16}/></Link>}</div>}
export function EmptyState({icon:Icon=Sparkles,title,copy,action,link}){return <div className="empty-state"><Icon size={30}/><h3>{title}</h3><p>{copy}</p>{action&&<Link className="btn btn-dark" to={link}>{action}</Link>}</div>}
