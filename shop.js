"use strict";

// Catalogue fields are sample product specifications. Replace them with your stock data.
const stock = [
  ["tee","Heavyweight Crew Tee","T-Shirts & Polos",799,"Ivory","100% cotton jersey","Relaxed","Dropped shoulders and a thick ribbed crew neck.","cargo","oxblood"],
  ["cargo","Utility Cargo Trousers","Trousers & Shorts",1699,"Olive","98% cotton, 2% elastane twill","Tapered","An elastic waist and two flap cargo pockets.","tee","denim"],
  ["oxblood","Oxblood Twill Overshirt","Outerwear",1899,"Oxblood","100% cotton twill","Relaxed","A button front and two patch pockets for easy layering.","tee","cargo"],
  ["sweat","Off-Duty Sweatshirt","Homewear",1299,"Charcoal","80% cotton, 20% polyester fleece","Relaxed","Soft brushed lining with ribbed cuffs and hem.","jogger","sleep"],
  ["linen","Linen-Blend Shirt","Shirts",1499,"White","55% linen, 45% cotton","Regular","An airy woven shirt with a button front and curved hem.","shorts","cargo"],
  ["shorts","Drawstring Easy Shorts","Trousers & Shorts",999,"Sand","97% cotton, 3% elastane","Regular","Knee-length shorts with a drawstring and side pockets.","linen","polo"],
  ["polo","Classic Piqué Polo","T-Shirts & Polos",999,"Black","100% cotton piqué","Regular","Textured knit with a two-button placket and ribbed collar.","shorts","cargo"],
  ["jogger","Soft Terry Joggers","Homewear",1199,"Heather grey","85% cotton, 15% polyester French terry","Tapered","A drawstring waist, side pockets and soft ankle cuffs.","sweat","henley"],
  ["denim","Washed Denim Jacket","Outerwear",2299,"Washed indigo","100% cotton denim","Regular","A classic button-front jacket with chest flap pockets.","tee","cargo"],
  ["resort","Camp Collar Shirt","Shirts",1299,"Midnight navy","100% viscose","Relaxed","A short-sleeve shirt with an open collar and straight hem.","shorts","tee"],
  ["henley","Ribbed Lounge Henley","Homewear",899,"Oatmeal","95% cotton, 5% elastane rib knit","Regular","Long sleeves with a soft rib knit and three-button neck.","sleep","jogger"],
  ["sleep","Checked Pyjama Trousers","Homewear",899,"Navy check","100% brushed cotton","Relaxed","Full-length lounge trousers with a soft drawstring waist.","henley","sweat"],
  ["tee-charcoal","Washed Crew Tee","T-Shirts & Polos",899,"Washed charcoal","100% cotton jersey","Relaxed","A soft washed finish, heavyweight jersey and a ribbed neckline.","cargo-sand","denim"],
  ["cargo-sand","Straight-Leg Cargo Trousers","Trousers & Shorts",1799,"Sand khaki","100% cotton twill","Straight","Full-length cargos with an elastic waist and roomy side pockets.","tee-charcoal","polo-ivory"],
  ["polo-ivory","Ivory Piqué Polo","T-Shirts & Polos",1099,"Ivory","100% cotton piqué","Regular","An airy piqué knit with a ribbed collar and short button placket.","shorts-olive","cargo-sand"],
  ["shorts-olive","Olive Drawstring Shorts","Trousers & Shorts",1099,"Olive","100% cotton twill","Regular","Knee-length shorts with a soft drawstring waist and side pockets.","polo-ivory","tee"]
];
const products = stock.map(([id,name,category,price,colour,fabric,fit,description,...related]) => ({
  id,name,category,price,colour,fabric,fit,description,related,
  sizes:["S","M","L","XL","XXL"],
  image:id + ".jpg"
}));

const icons = {
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  heart:'<path d="M20.8 5.4a5 5 0 0 0-7.1 0L12 7.1l-1.7-1.7a5 5 0 0 0-7.1 7.1l1.7 1.7L12 21l7.1-6.8 1.7-1.7a5 5 0 0 0 0-7.1Z"/>',
  moon:'<path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>'
};
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[name] + '</svg>';
const get = id => document.getElementById(id);
const find = id => products.find(product => product.id === id);
const dialog = get("dialog");
const content = get("dialog-content");
const categories = ["All","T-Shirts & Polos","Shirts","Trousers & Shorts","Outerwear","Homewear"];
const catalogueSections = [
  ["T-Shirts",["tee","tee-charcoal"]],
  ["Cargo Trousers",["cargo","cargo-sand"]],
  ["Polo Shirts",["polo","polo-ivory"]],
  ["Shirts",["linen","resort"]],
  ["Shorts",["shorts","shorts-olive"]],
  ["Outerwear",["oxblood","denim"]],
  ["Homewear Tops",["sweat","henley"]],
  ["Homewear Bottoms",["jogger","sleep"]]
];
const sortProducts = {
  name:(a,b) => a.name.localeCompare(b.name)
};

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem("santvar-" + key)) ?? fallback; }
  catch { return fallback; }
}

function write(key, value) {
  try { localStorage.setItem("santvar-" + key, JSON.stringify(value)); }
  catch { /* Shopping remains usable if private browsing blocks storage. */ }
}

const savedWishlist = read("wishlist", []);
const wishlist = new Set(Array.isArray(savedWishlist) ? savedWishlist.filter(find) : []);
let category = "All";
let panel = "";
let noticeTimer;
const grid = get("grid");

function announce(message) {
  get("notice").textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { get("notice").textContent = ""; }, 2600);
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  get("theme").innerHTML = icon(theme === "dark" ? "sun" : "moon");
  get("theme").setAttribute("aria-label", theme === "dark" ? "Use light theme" : "Use dark theme");
  write("colour-mode", theme);
}

function photo(product, classes = "") {
  return '<img class="' + classes + '" src="' + product.image + '" alt="' + product.name + ' in ' + product.colour + '" loading="lazy" width="480" height="480">';
}

function card(product) {
  const open = 'data-product="' + product.id + '"';
  return '<article class="card"><button type="button" class="card-image" ' + open + ' aria-label="View ' + product.name + '">' + photo(product) +
    '</button><button type="button" class="heart" data-save="' + product.id + '" aria-label="Wishlist ' + product.name + '" aria-pressed="' + wishlist.has(product.id) +
    '">' + icon("heart") + '</button><button type="button" class="card-title" ' + open + '>' + product.name +
    '</button><p>' + product.colour + ' · ' + product.fit + ' fit</p></article>';
}

function renderCatalogue() {
  const sort = sortProducts[get("sort").value];
  let count = 0;
  grid.innerHTML = catalogueSections.map(([title,ids]) => {
    const items = ids.map(find).filter(product => category === "All" || product.category === category);
    if (!items.length) return "";
    if (sort) items.sort(sort);
    count += items.length;
    return '<section class="product-group"><h3>' + title + '</h3><div class="grid">' +
      items.map(card).join("") + '</div></section>';
  }).join("");
  get("result-count").textContent = count + (count === 1 ? " item" : " items");
  get("filters").querySelectorAll("button").forEach(button =>
    button.setAttribute("aria-pressed", button.dataset.category === category));
}

function show(title, html) {
  panel = title;
  dialog.classList.toggle("product", title === "Product");
  get("dialog-title").textContent = title === "Product" ? "Product details" : title;
  content.innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

function openProduct(id) {
  const product = find(id);
  if (!product) return;
  const isBottom = product.category === "Trousers & Shorts" || id === "jogger" || id === "sleep";
  const sizeRange = isBottom ? "Waist in inches" : "Chest in inches";
  const measurements = isBottom ? ["28–30","30–32","32–34","34–36","36–38"] : ["35–37","38–40","41–43","44–46","47–49"];
  show("Product", '<div class="detail-layout">' + photo(product,"detail-photo") +
    '<div><h3>' + product.name + '</h3><p>' + product.description +
    '</p><p>Colour · ' + product.colour + '</p><p>Sizes · ' + product.sizes.join(", ") + '</p></div></div>' +
    '<dl class="specs"><dt>Fabric</dt><dd>' + product.fabric + '</dd><dt>Fit</dt><dd>' + product.fit +
    '</dd><dt>Care</dt><dd>Wash cold with similar colours. Line dry.</dd></dl><details><summary>Size guide</summary><p>' +
    sizeRange + ' · ' + product.sizes.map((size,index) => size + ' ' + measurements[index]).join(" · ") +
    '</p></details><hr><h3>Style it with</h3><div class="related">' + product.related.map(find).map(card).join("") + '</div>');
  content.querySelector(".detail-photo").loading = "eager";
}

function lineItem(product, detail, action) {
  return '<article class="line-item">' + photo(product) + '<div><button type="button" class="card-title" data-product="' +
    product.id + '">' + product.name + '</button><p>' + detail + '</p></div>' + action + '</article>';
}

function renderSearch() {
  const query = get("query").value.toLowerCase().trim();
  const words = query.split(/\s+/);
  const found = products.filter(product => words.every(word =>
    [product.name,product.colour,product.category,product.fabric].join(" ").toLowerCase().includes(word)));
  get("search-results").innerHTML = found.length ? found.map(product => lineItem(product,product.colour,"")).join("") :
    "<p>No matching products. Try a colour, fabric, or clothing type.</p>";
}

function openPanel(name) {
  if (name === "Search") {
    show("Search", '<label class="search-label">Search menswear<input type="search" id="query" placeholder="Try navy, cotton, or joggers" autocomplete="off"></label><div id="search-results" class="results" aria-live="polite"></div>');
    renderSearch();
    get("query").focus();
  }
  if (name === "Wishlist") {
    const items = [...wishlist].map(find);
    show("Wishlist", items.length ? '<div class="related">' + items.map(card).join("") + '</div>' :
      '<p>Your wishlist is empty. Tap the heart on any product to save it.</p>');
  }
}

document.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = icon(el.dataset.icon); });
categories.forEach(name => {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.category = name;
  button.textContent = name;
  get("filters").append(button);
});
get("year").textContent = new Date().getFullYear();
setTheme(read("colour-mode","dark") === "light" ? "light" : "dark");
renderCatalogue();

get("theme").addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
get("sort").addEventListener("change", renderCatalogue);
dialog.querySelector(".close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
content.addEventListener("input", event => { if (event.target.id === "query") renderSearch(); });
document.addEventListener("click", event => {
  const control = event.target.closest("button,a");
  if (!control) return;
  const {category:requested,product,save,panel:requestedPanel} = control.dataset;
  if (requested) {
    category = requested;
    renderCatalogue();
  }
  if (product) openProduct(product);
  if (requestedPanel) openPanel(requestedPanel);
  if (save) {
    if (wishlist.has(save)) wishlist.delete(save);
    else wishlist.add(save);
    write("wishlist",[...wishlist]);
    document.querySelectorAll('[data-save="' + save + '"]').forEach(button =>
      button.setAttribute("aria-pressed",wishlist.has(save)));
    if (dialog.open && panel === "Wishlist") openPanel("Wishlist");
    announce(wishlist.has(save) ? "Saved to wishlist" : "Removed from wishlist");
  }
});
