const BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5050";

async function req(path, opts={}){
  const res = await fetch(BASE + path, {
    ...opts,
    headers: {
      "Content-Type":"application/json",
      ...(opts.headers||{})
    },
    cache: "no-store"
  });
  if(!res.ok){
    let msg;
    try{ msg = await res.text(); }catch(e){ msg = res.statusText; }
    throw new Error(msg || ("HTTP " + res.status));
  }
  return res.json();
}

export const api = {
  system: ()=>req("/api/reports/system"),
  productsReport: ()=>req("/api/reports/products"),
  products: ()=>req("/api/products"),
  syncProducts: ()=>req("/api/sync/products",{ method:"POST" }),
  syncStocks: ()=>req("/api/sync/stocks",{ method:"POST" }),
  regenerateDesc: (code)=>req(`/api/ai/regenerate/${code}`,{ method:"POST" })
};