import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
const StoreContext=createContext(null);
export const useStore=()=>useContext(StoreContext);
export function StoreProvider({children}){
 const {user}=useAuth(),[cart,setCart]=useState({items:[]}),[wishlist,setWishlist]=useState([]);
 const refresh=async()=>{if(!user){setCart({items:[]});setWishlist([]);return;} try{const [c,w]=await Promise.all([api.get('/cart'),api.get('/wishlist')]);setCart(c.data.cart||{items:[]});setWishlist(w.data.wishlist?.products||[]);}catch{}};
 useEffect(()=>{refresh();},[user]);
 const addToCart=async(productId,quantity=1)=>{const r=await api.post('/cart/items',{productId,quantity});setCart(r.data.cart);};
 const changeQty=async(id,quantity)=>{const r=await api.patch(`/cart/items/${id}`,{quantity});setCart(r.data.cart);};
 const removeCart=async id=>{const r=await api.delete(`/cart/items/${id}`);setCart(r.data.cart||{items:[]});};
 const toggleWishlist=async id=>{if(wishlist.some(p=>(p._id||p)===id)){const r=await api.delete(`/wishlist/${id}`);setWishlist(r.data.wishlist?.products||[]);}else{const r=await api.post('/wishlist',{productId:id});setWishlist(r.data.wishlist?.products||[]);}};
 return <StoreContext.Provider value={{cart,wishlist,refresh,addToCart,changeQty,removeCart,toggleWishlist}}>{children}</StoreContext.Provider>;
}
