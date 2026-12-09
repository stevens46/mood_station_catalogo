/* Mood Station - catálogo orientado a objetos (JavaScript ES6+) */

class Product {
  constructor({id,name,category,price,oldPrice=null,stock,description="",sizes=[],colors=[],image,offer=false,offerLabel=""}) {
    Object.assign(this,{id,name,category,price,oldPrice,stock,description,sizes,colors,image,offer,offerLabel});
  }
  get isSoldOut(){ return this.stock <= 0; }
  get stockStatus(){
    if(this.stock<=0) return {code:"out",label:"Agotado"};
    if(this.stock<=3) return {code:"last",label:"Últimas unidades"};
    if(this.stock<=6) return {code:"low",label:"A punto de agotarse"};
    return {code:"available",label:"Disponible"};
  }
  get hasDiscount(){ return this.oldPrice !== null && this.oldPrice > this.price; }
  get discountPercent(){
    return this.hasDiscount ? Math.round((1-this.price/this.oldPrice)*100) : 0;
  }
}

class ProductCatalog {
  constructor(products){ this.products=products; }
  getAll(){ return [...this.products]; }
  getById(id){ return this.products.find(product=>product.id===id) || null; }
  search({term="",category="todos",offersOnly=false}={}){
    const normalized=term.trim().toLocaleLowerCase("es");
    return this.products.filter(product=>{
      const matchesText=!normalized || `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase("es").includes(normalized);
      const matchesCategory=category==="todos" || product.category===category;
      const matchesOffer=!offersOnly || product.offer || product.hasDiscount;
      return matchesText && matchesCategory && matchesOffer;
    });
  }
  getOffers(){ return this.products.filter(p=>p.offer || p.hasDiscount); }
}

class ShoppingList {
  constructor(catalog){ this.catalog=catalog; this.items=new Map(); }
  add(productId){
    const product=this.catalog.getById(productId);
    if(!product || product.isSoldOut) return false;
    const current=this.items.get(productId)||0;
    if(current>=product.stock) return false;
    this.items.set(productId,current+1); return true;
  }
  remove(productId){ this.items.delete(productId); }
  getItems(){
    return [...this.items.entries()].map(([id,quantity])=>({product:this.catalog.getById(id),quantity})).filter(item=>item.product);
  }
  getCount(){ return [...this.items.values()].reduce((sum,n)=>sum+n,0); }
  clear(){ this.items.clear(); }
}

class WhatsAppService {
  constructor(config){ this.number=config.whatsappNumber; this.storeName=config.storeName; }
  createProductMessage(product){
    return `Hola, ${this.storeName}. Quisiera consultar por esta prenda:\n• ${product.name}\n• Precio referencial: ${this.formatPrice(product.price)}\n• Disponibilidad publicada: ${product.stockStatus.label}\n¿Me pueden confirmar tallas, colores y disponibilidad?`;
  }
  createOrderMessage(items){
    const lines=items.map(({product,quantity})=>`• ${product.name} x${quantity} — ${this.formatPrice(product.price)} c/u (${product.stockStatus.label})`);
    return `Hola, ${this.storeName}. Quisiera consultar y confirmar este pedido:\n${lines.join("\n")}\n\n¿Me confirman disponibilidad, tallas, colores y total?`;
  }
  createGeneralMessage(){ return `Hola, ${this.storeName}. Quisiera recibir información sobre sus productos y ofertas.`; }
  open(message){
    if(!/^\d{10,15}$/.test(this.number) || this.number==="51999999999"){
      alert("Configura el número real de WhatsApp en js/config.js antes de publicar la página.");
      return;
    }
    const url=`https://wa.me/${this.number}?text=${encodeURIComponent(message)}`;
    window.open(url,"_blank","noopener,noreferrer");
  }
  formatPrice(value){ return new Intl.NumberFormat("es-PE",{style:"currency",currency:"PEN"}).format(value); }
}

class MoodStationApp {
  constructor(){
    this.catalog=new ProductCatalog(this.createProducts());
    this.shoppingList=new ShoppingList(this.catalog);
    this.whatsapp=new WhatsAppService(window.MOOD_STATION_CONFIG);
    this.elements={
      products:document.getElementById("product-grid"),offers:document.getElementById("offer-grid"),
      search:document.getElementById("search-input"),category:document.getElementById("category-filter"),
      offersOnly:document.getElementById("offers-only"),count:document.getElementById("results-count"),
      empty:document.getElementById("empty-state"),cartCount:document.getElementById("cart-count"),
      cartItems:document.getElementById("cart-items"),drawer:document.getElementById("cart-drawer"),
      overlay:document.getElementById("cart-overlay"),toast:document.getElementById("toast")
    };
    this.bindEvents(); this.render();
  }
  /* Datos demostrativos: reemplazar por el inventario y precios reales de la tienda. */
  createProducts(){
    return [
      new Product({id:1,name:"Polo Essential",category:"Polos",price:39.90,oldPrice:49.90,stock:8,description:"Polo casual para uso diario.",sizes:["S","M","L"],colors:["Negro","Blanco"],image:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=80",offer:true,offerLabel:"-20%"}),
      new Product({id:2,name:"Camisa Urban",category:"Camisas",price:59.90,oldPrice:69.90,stock:3,description:"Camisa de estilo urbano.",sizes:["M","L"],colors:["Celeste","Blanco"],image:"https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=700&q=80",offer:true,offerLabel:"OFERTA"}),
      new Product({id:3,name:"Pantalón Daily",category:"Pantalones",price:79.90,stock:5,description:"Pantalón versátil.",sizes:["28","30","32"],colors:["Azul","Negro"],image:"https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=700&q=80"}),
      new Product({id:4,name:"Vestido Casual",category:"Vestidos",price:69.90,oldPrice:89.90,stock:2,description:"Vestido para diferentes ocasiones.",sizes:["S","M"],colors:["Negro","Beige"],image:"https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=700&q=80",offer:true,offerLabel:"-22%"}),
      new Product({id:5,name:"Short Weekend",category:"Shorts",price:44.90,stock:12,description:"Short cómodo de estilo casual.",sizes:["S","M","L"],colors:["Arena","Negro"],image:"https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=700&q=80"}),
      new Product({id:6,name:"Blusa Soft",category:"Blusas",price:49.90,stock:6,description:"Blusa ligera.",sizes:["S","M","L"],colors:["Blanco","Rosa"],image:"https://images.unsplash.com/photo-1566206091558-7f218b696731?auto=format&fit=crop&w=700&q=80"}),
      new Product({id:7,name:"Polo Basic",category:"Polos",price:35.00,stock:0,description:"Polo básico.",sizes:["M","L"],colors:["Gris"],image:"https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=700&q=80"}),
      new Product({id:8,name:"Camisa Relax",category:"Camisas",price:64.90,stock:9,description:"Camisa de corte relajado.",sizes:["M","L","XL"],colors:["Blanco","Verde"],image:"https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=700&q=80"})
    ];
  }
  bindEvents(){
    this.elements.search.addEventListener("input",()=>this.renderProducts());
    this.elements.category.addEventListener("change",()=>this.renderProducts());
    this.elements.offersOnly.addEventListener("change",()=>this.renderProducts());
    document.getElementById("open-cart").addEventListener("click",()=>this.openCart());
    document.getElementById("close-cart").addEventListener("click",()=>this.closeCart());
    this.elements.overlay.addEventListener("click",()=>this.closeCart());
    document.getElementById("send-order").addEventListener("click",()=>this.sendOrder());
    document.getElementById("contact-whatsapp").addEventListener("click",event=>{
      event.preventDefault(); this.whatsapp.open(this.whatsapp.createGeneralMessage());
    });
    this.elements.products.addEventListener("click",event=>{
      const button=event.target.closest("button[data-action]");
      if(!button) return;
      const product=this.catalog.getById(Number(button.dataset.id));
      if(!product) return;
      if(button.dataset.action==="add"){
        if(this.shoppingList.add(product.id)){this.renderCart();this.showToast("Prenda agregada a tu pedido.");}
        else this.showToast("No hay más unidades disponibles para agregar.");
      }
      if(button.dataset.action==="ask") this.whatsapp.open(this.whatsapp.createProductMessage(product));
    });
    this.elements.offers.addEventListener("click",event=>{
      const button=event.target.closest("button[data-id]");
      if(!button) return;
      const product=this.catalog.getById(Number(button.dataset.id));
      if(product) this.whatsapp.open(this.whatsapp.createProductMessage(product));
    });
    this.elements.cartItems.addEventListener("click",event=>{
      const button=event.target.closest("button[data-remove]");
      if(button){this.shoppingList.remove(Number(button.dataset.remove));this.renderCart();}
    });
    document.getElementById("year").textContent=new Date().getFullYear();
  }
  render(){this.renderOffers();this.renderProducts();this.renderCart();}
  renderOffers(){
    const offers=this.catalog.getOffers();
    this.elements.offers.innerHTML=offers.slice(0,3).map(product=>`
      <article class="offer-card">
        <span class="offer-tag">${this.escape(product.offerLabel||"OFERTA ESPECIAL")}</span>
        <div><h3>${this.escape(product.name)}</h3><p>${product.hasDiscount?`Antes ${this.whatsapp.formatPrice(product.oldPrice)} · Ahora ${this.whatsapp.formatPrice(product.price)}`:"Consulta la promoción y disponibilidad."}</p></div>
        <button class="offer-cta" data-id="${product.id}">Consultar oferta ↗</button>
      </article>`).join("");
  }
  renderProducts(){
    const products=this.catalog.search({term:this.elements.search.value,category:this.elements.category.value,offersOnly:this.elements.offersOnly.checked});
    this.elements.count.textContent=`${products.length} producto${products.length===1?"":"s"} encontrado${products.length===1?"":"s"}`;
    this.elements.empty.hidden=products.length!==0;
    this.elements.products.innerHTML=products.map(product=>this.productCard(product)).join("");
  }
  productCard(product){
    const status=product.stockStatus;
    return `<article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${this.escape(product.name)}" loading="lazy" onerror="this.style.display='none'">
        ${product.hasDiscount?`<span class="product-badge">-${product.discountPercent}%</span>`:""}
        <span class="product-stock status-${status.code}"><i class="legend-dot"></i>${status.label}${product.stock>0?` · ${product.stock}`:""}</span>
      </div>
      <div class="product-info"><span class="product-category">${this.escape(product.category)}</span>
        <h3>${this.escape(product.name)}</h3>
        <div class="product-prices"><span class="current-price">${this.whatsapp.formatPrice(product.price)}</span>${product.hasDiscount?`<span class="old-price">${this.whatsapp.formatPrice(product.oldPrice)}</span>`:""}</div>
        <div class="product-actions"><button class="small-button" data-action="ask" data-id="${product.id}">Consultar</button><button class="small-button primary" data-action="add" data-id="${product.id}" ${product.isSoldOut?"disabled":""}>${product.isSoldOut?"Agotado":"+ Agregar"}</button></div>
      </div></article>`;
  }
  renderCart(){
    this.elements.cartCount.textContent=this.shoppingList.getCount();
    const items=this.shoppingList.getItems();
    this.elements.cartItems.innerHTML=items.length?items.map(({product,quantity})=>`
      <div class="cart-row"><img src="${product.image}" alt=""><div><h4>${this.escape(product.name)} × ${quantity}</h4><p>${this.whatsapp.formatPrice(product.price)} c/u</p></div><button class="remove-item" data-remove="${product.id}">Quitar</button></div>`).join(""):`<div class="cart-empty">Todavía no agregaste prendas.<br>Explora el catálogo para comenzar.</div>`;
    document.getElementById("send-order").disabled=items.length===0;
  }
  openCart(){this.elements.drawer.classList.add("open");this.elements.drawer.setAttribute("aria-hidden","false");this.elements.overlay.hidden=false;}
  closeCart(){this.elements.drawer.classList.remove("open");this.elements.drawer.setAttribute("aria-hidden","true");this.elements.overlay.hidden=true;}
  sendOrder(){
    const items=this.shoppingList.getItems();
    if(!items.length)return;
    this.whatsapp.open(this.whatsapp.createOrderMessage(items));
  }
  showToast(message){
    this.elements.toast.textContent=message;this.elements.toast.classList.add("show");
    clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>this.elements.toast.classList.remove("show"),2400);
  }
  escape(value){return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));}
}

document.addEventListener("DOMContentLoaded",()=>{window.moodStationApp=new MoodStationApp();});