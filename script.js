/* =========================
   EGYA DURIAN PREMIUM
========================= */

/* =========================
   CONFIGURED WHATSAPP NUMBER
========================= */
function getConfiguredWhatsAppNumber() {
  const configured = document.body?.getAttribute('data-admin-whatsapp-number') || '';
  const digits = configured.replace(/\D/g, '');
  if (digits.length >= 7 && digits.length <= 15) return digits;
  const candidates = [
    document.querySelector('.floating-wa')?.getAttribute('href') || '',
    ...Array.from(document.querySelectorAll('.hero-social a, .footer-social a')).map(anchor => anchor.getAttribute('href') || ''),
  ];
  for (const href of candidates) {
    const match = href.match(/wa\.me\/(\d{7,15})/i);
    if (match) return match[1];
  }
  return '6281378874840';
}

let cart = [];

let appliedVoucherCode = "";
let voucherQuote = null;
let voucherQuoteCartSignature = "";
let voucherRequestSequence = 0;
const voucherInput = document.getElementById("voucherInput");
const discountInfo = document.getElementById("discountInfo");
const formatterIDR = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

/* =========================
   LOADER
========================= */

function hideLoader() {

    const loader = document.getElementById("loader");

    if (!loader || loader.dataset.hidden === "true") return;

    loader.dataset.hidden = "true";

    loader.classList.add("loader-hide");

    setTimeout(() => {

        loader.style.display = "none";

    }, 600);

}

if (document.readyState === "loading") {

    document.addEventListener("DOMContentLoaded", hideLoader, { once: true });

} else {

    hideLoader();

}

// Pengaman jika proses pemuatan halaman tertunda
setTimeout(hideLoader, 4000);


/* =========================
   DARK MODE
========================= */

const darkBtn =
document.getElementById("darkModeBtn");

darkBtn.addEventListener("click", () => {

document.body.classList.toggle("dark");

localStorage.setItem(
"darkMode",
document.body.classList.contains("dark")
);

});

const savedTheme = localStorage.getItem("darkMode");
if(savedTheme === "false"){ document.body.classList.remove("dark"); }
else{ document.body.classList.add("dark"); }

/* =========================
   MEMBER STORAGE
========================= */

const saveMemberBtn =
document.getElementById("saveMember");

if(saveMemberBtn){

saveMemberBtn.addEventListener(
"click",
() => {

const name =
document.getElementById("memberName").value;

if(name.trim() !== ""){

localStorage.setItem(
"memberName",
name
);

showToast(
`Selamat datang ${name}`
);

}

});

}

/* =========================
   PROMO SLIDER
========================= */

const slides =
document.querySelectorAll(".slide");

let currentSlide = 0;

function promoSlider(){

slides.forEach(slide => {

slide.classList.remove("active");

});

currentSlide++;

if(
currentSlide >= slides.length
){

currentSlide = 0;

}

slides[currentSlide]
.classList.add("active");

}

if(slides.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    setInterval(promoSlider,3000);
}

/* =========================
   FAQ
========================= */

document
.querySelectorAll(".faq-question")
.forEach(btn => {

btn.addEventListener(
"click",
() => {

btn.parentElement
.classList.toggle("active");

});

});

/* =========================
   SEARCH
========================= */

const searchInput =
document.getElementById("searchInput");

function applyProductFilters(){
    const keyword = (searchInput?.value || "").trim().toLocaleLowerCase("id-ID");
    const activeCategory = document.querySelector(".filter-btn.active")?.dataset.category || "all";

    const wishlistOnly = document.getElementById("wishlistShortcut")?.classList.contains("active") || false;
    let visibleCount = 0;
    document.querySelectorAll(".product-card").forEach((card,index) => {
        const title = card.querySelector("h3")?.textContent.toLocaleLowerCase("id-ID") || "";
        const categoryKey = (card.dataset.category || "").toLocaleLowerCase("id-ID");
        const categoryLabel = [...filterBtns].find(btn => btn.dataset.category === categoryKey)?.textContent.trim().toLocaleLowerCase("id-ID") || "";
        const searchable = [title, categoryKey, categoryLabel, card.dataset.variant, card.dataset.sku, card.dataset.name, card.dataset.adminProductId]
            .filter(Boolean).join(" ").toLocaleLowerCase("id-ID");
        const categoryMatches = activeCategory === "all" || categoryKey === activeCategory;
        const searchMatches = !keyword || searchable.includes(keyword);
        const wishlistMatches = !wishlistOnly || wishlist.includes(getStableProductId(card,index));
        card.hidden = !(categoryMatches && searchMatches && wishlistMatches);
        if(!card.hidden) visibleCount += 1;
    });
    const emptyState = document.getElementById("productEmptyState");
    if(emptyState){
        emptyState.hidden = visibleCount > 0;
        const heading = emptyState.querySelector("strong");
        const message = emptyState.querySelector("span");
        if(heading && message){
            if(wishlistOnly && wishlist.length === 0){ heading.textContent = "Wishlist Anda masih kosong"; message.textContent = "Tekan ikon hati pada produk untuk menyimpannya di sini."; }
            else if(wishlistOnly){ heading.textContent = "Tidak ada produk favorit yang cocok"; message.textContent = "Coba ubah kata pencarian atau kategori untuk melihat favorit lain."; }
            else { heading.textContent = "Produk tidak ditemukan"; message.textContent = "Periksa ejaan atau coba kata pencarian yang lebih umum."; }
        }
    }
    const resultCount = document.getElementById("productResultCount");
    if(resultCount) resultCount.textContent = `${visibleCount} produk ditampilkan`;
}

if(searchInput){
    searchInput.addEventListener("input", () => {
        disableWishlistFilter();
        filterBtns.forEach(button => button.classList.toggle("active", button.dataset.category === "all"));
        applyProductFilters();
    });
}

/* =========================
   FILTER PRODUK
========================= */

const filterBtns =
document.querySelectorAll(".filter-btn");

const wishlistShortcut = document.getElementById("wishlistShortcut");

filterBtns.forEach(btn => {

btn.addEventListener(
"click",
() => {
disableWishlistFilter();
if(searchInput) searchInput.value = "";
filterBtns.forEach(b => b.classList.toggle("active", b === btn));
applyProductFilters();

});

});

/* =========================
   QTY BUTTON
========================= */

document
.querySelectorAll(".plus-btn")
.forEach(btn => {

btn.addEventListener(
"click",
() => {

let input =
btn.parentElement
.querySelector(".qty-input");

input.value = Math.max(0, Number.parseInt(input.value, 10) || 0) + 1;

});

});

document
.querySelectorAll(".minus-btn")
.forEach(btn => {

btn.addEventListener(
"click",
() => {

let input =
btn.parentElement
.querySelector(".qty-input");

const currentQuantity = Math.max(0, Number.parseInt(input.value, 10) || 0);
if(currentQuantity > 0){
    input.value = currentQuantity - 1;
}

});

});

/* =========================
   TOAST
========================= */

function showToast(text){

const toast =
document.getElementById("toast");

toast.innerText = text;

toast.classList.add("show");

setTimeout(() => {

toast.classList.remove("show");

}, 2500);

}
/* =========================
   WISHLIST
========================= */

let wishlist = [];
const productCards = [...document.querySelectorAll(".product-card")];
function getStableProductId(card, index){
    return String(card?.dataset.adminProductId || card?.dataset.productId || `legacy-${index}`).trim();
}
try {
    const storedWishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
    const validIds = new Set(productCards.map((card,index) => getStableProductId(card,index)));
    wishlist = Array.isArray(storedWishlist) ? [...new Set(storedWishlist.map(value => {
        if (typeof value === "string") return validIds.has(value) ? value : null;
        if (Number.isInteger(value) && value >= 0 && value < productCards.length) return getStableProductId(productCards[value],value);
        return null;
    }).filter(Boolean))] : [];
    if(Array.isArray(storedWishlist) && storedWishlist.some(value => typeof value !== "string")) localStorage.setItem("wishlist", JSON.stringify(wishlist));
} catch (error) {
    wishlist = [];
}

document
.querySelectorAll(".wishlist-btn")
.forEach((btn,index)=>{
const productId = getStableProductId(btn.closest(".product-card"),index);

if(wishlist.includes(productId)){
btn.classList.add("active");
}
btn.setAttribute("aria-pressed", String(wishlist.includes(productId)));

btn.addEventListener("click",()=>{

btn.classList.toggle("active");

if(btn.classList.contains("active")){

if(!wishlist.includes(productId)) wishlist.push(productId);

showToast(
"❤️ Ditambahkan ke Wishlist"
);

}else{

wishlist = wishlist.filter(item => item !== productId);

showToast(
"💔 Dihapus dari Wishlist"
);

}

localStorage.setItem(
"wishlist",
JSON.stringify(wishlist)
);
btn.setAttribute("aria-pressed", String(btn.classList.contains("active")));
updateWishlistIndicator();
if(wishlistShortcut?.classList.contains("active")){ applyProductFilters(); }

});

});

wishlistShortcut?.addEventListener("click", event => {
    const button = event.currentTarget;
    const shouldActivate = !button.classList.contains("active");
    if(shouldActivate){
        if(searchInput) searchInput.value = "";
        filterBtns.forEach(filter => filter.classList.toggle("active", filter.dataset.category === "all"));
    }
    button.classList.toggle("active", shouldActivate);
    button.setAttribute("aria-pressed", String(shouldActivate));
    applyProductFilters();
    document.getElementById("products")?.scrollIntoView({behavior:"smooth",block:"start"});
});

function disableWishlistFilter(){
    if(!wishlistShortcut?.classList.contains("active")) return;
    wishlistShortcut.classList.remove("active");
    wishlistShortcut.setAttribute("aria-pressed", "false");
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => anchor.addEventListener("click", () => {
    disableWishlistFilter();
    if(searchInput) searchInput.value = "";
    filterBtns.forEach(filter => filter.classList.toggle("active", filter.dataset.category === "all"));
    applyProductFilters();
}));

document.getElementById("searchShortcut")?.addEventListener("click", event => {
    event.preventDefault();
    searchInput?.scrollIntoView({behavior:"smooth",block:"center"});
    searchInput?.focus({preventScroll:true});
});

function updateWishlistIndicator(){
    if(!wishlistShortcut) return;
    const count = document.getElementById("wishlistCount");
    if(count) count.textContent = String(wishlist.length);
    wishlistShortcut.setAttribute("aria-label", `Wishlist, ${wishlist.length} produk tersimpan`);
    wishlistShortcut.setAttribute("aria-pressed", String(wishlistShortcut.classList.contains("active")));
}
updateWishlistIndicator();
applyProductFilters();
/* =========================
   CART ELEMENT
========================= */

const cartBtn =
document.getElementById("cartBtn");

const cartSidebar =
document.getElementById("cartSidebar");

const closeCart =
document.getElementById("closeCart");

const overlay =
document.getElementById("overlay");

const cartItems =
document.getElementById("cart-items");

const cartCount =
document.getElementById("cart-count");

const cartTotal =
document.getElementById("cart-total");

/* =========================
   OPEN CLOSE CART
========================= */

cartBtn.addEventListener(
"click",
()=>{

cartSidebar.classList.add("active");

overlay.classList.add("active");

document.body.classList.add("no-scroll");

});

closeCart.addEventListener(
"click",
closeSidebar
);

overlay.addEventListener(
"click",
closeSidebar
);

function closeSidebar(){

cartSidebar.classList.remove("active");
overlay.classList.remove("active");
document.body.classList.remove("no-scroll");

}

/* =========================
   ADD TO CART
========================= */

document
.querySelectorAll(".buy-btn")
.forEach(btn=>{

btn.addEventListener(
"click",
()=>{

const card =
btn.closest(".product-card");

const name =
card.querySelector("h3")
.innerText;

const price =
parseInt(
card.dataset.price
);

const qty =
parseInt(
card.querySelector(".qty-input")
.value
);
const productId = card.dataset.adminProductId || name;

if(qty <= 0){

showToast(
"Masukkan jumlah terlebih dahulu"
);

return;

}

let existing =
cart.find(
item => (item.productId || item.name) === productId
);

if(existing){

existing.qty += qty;

}else{

cart.push({

productId:productId,
name:name,
price:price,
qty:qty

});

}

showToast(
"🛒 Produk ditambahkan"
);

updateCart();

saveCart();

});

});

/* =========================
   UPDATE CART
========================= */

function escapeHTML(value){
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
}

function updateCart(){

cartItems.innerHTML = "";

let total = 0;
let totalQty = 0;
const currentSignature = cartSignature();

if(cart.length === 0){
voucherQuote = null;
voucherQuoteCartSignature = "";

cartItems.innerHTML =

"<p>Belum ada produk</p>";

cartCount.innerText = "0";
cartTotal.innerText = "0";
renderVoucherInfo(appliedVoucherCode ? "Tambahkan produk untuk memeriksa ulang voucher." : "");

return;

}

cart.forEach((item,index)=>{

total +=
item.price * item.qty;

totalQty += item.qty;

cartItems.innerHTML +=

`
<div class="cart-item">

<div>

<strong>
${escapeHTML(item.name)}
</strong>

<p>
Rp ${item.price.toLocaleString()}
</p>

<div class="cart-qty">

<button
class="cart-minus"
onclick="changeQty(${index},-1)">

-

</button>

<span>

${item.qty}

</span>

<button
class="cart-plus"
onclick="changeQty(${index},1)">

+

</button>

</div>

</div>

<div>

<button
class="remove-btn"
onclick="removeItem(${index})">

Hapus

</button>

</div>

</div>
`;

});

const quoteIsCurrent = Boolean(voucherQuote && voucherQuoteCartSignature === currentSignature);
if(quoteIsCurrent) total = voucherQuote.total;

cartCount.innerText =
totalQty;

cartTotal.innerText =
total.toLocaleString("id-ID");
renderVoucherInfo();
if(appliedVoucherCode && cart.length && !quoteIsCurrent) refreshVoucherQuote();

}

/* =========================
   CHANGE QTY
========================= */

function changeQty(index,value){

cart[index].qty += value;

if(
cart[index].qty <= 0
){

cart.splice(index,1);

}

updateCart();
saveCart();

}

/* =========================
   REMOVE ITEM
========================= */

function removeItem(index){

cart.splice(index,1);

updateCart();
saveCart();

showToast(
"🗑️ Produk dihapus"
);

}

/* =========================
   SAVE CART
========================= */

function saveCart(){

localStorage.setItem(
"durianCart",
JSON.stringify(cart)
);

}

/* =========================
   LOAD CART
========================= */

function loadCart(){
    try {
        const savedCart = JSON.parse(localStorage.getItem("durianCart") || "[]");
        cart = Array.isArray(savedCart) ? savedCart.filter(item =>
            item && typeof item.name === "string" &&
            Number.isFinite(Number(item.price)) && Number(item.price) >= 0 &&
            Number.isFinite(Number(item.qty)) && Number(item.qty) > 0
        ).map(item => ({
            productId: typeof item.productId === "string" ? item.productId.slice(0, 120) : item.name.slice(0, 120),
            name: item.name.slice(0, 120),
            price: Math.round(Number(item.price)),
            qty: Math.min(99, Math.max(1, Math.floor(Number(item.qty))))
        })) : [];
    } catch (error) {
        cart = [];
    }
    updateCart();
}

loadCart();

/* =========================
   VOUCHER
========================= */

const voucherBtn = document.getElementById("applyVoucher");

function formatRupiah(amount){ return `Rp ${formatterIDR.format(Math.max(0, Math.round(Number(amount) || 0)))}`; }
function cartSignature(){ return JSON.stringify(cart.map(item => [item.productId || item.name, Number(item.qty)])); }
function cartQuoteItems(){ return cart.map(item => ({ productId: item.productId || item.name, quantity: Number(item.qty) })); }
function renderVoucherInfo(message){
    if(!discountInfo) return;
    const removeButton = document.getElementById("removeVoucher");
    if(removeButton) removeButton.hidden = !appliedVoucherCode;
    if(message){ discountInfo.textContent = message; return; }
    if(!appliedVoucherCode){ discountInfo.textContent = "Tidak ada diskon"; return; }
    if(voucherQuote && voucherQuoteCartSignature === cartSignature()){
        discountInfo.textContent = `Voucher ${voucherQuote.voucherCode} · diskon ${voucherQuote.discountPercent}% · potongan ${formatRupiah(voucherQuote.discountAmount)}`;
    }else discountInfo.textContent = "Memeriksa voucher dan total terbaru…";
}
async function requestServerQuote(code = ""){
    const response = await fetch("/api/voucher", {
        method: "POST", credentials: "same-origin", cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, items: cartQuoteItems() }),
    });
    let result = {};
    try { result = await response.json(); } catch {}
    if(!response.ok || !result.ok || !result.quote) throw new Error(result.message || "Server belum dapat memverifikasi harga dan voucher.");
    return result.quote;
}
function acceptServerQuote(quote, signature){
    if(signature !== cartSignature()) return false;
    voucherQuote = quote;
    voucherQuoteCartSignature = signature;
    const latestById = new Map(quote.lines.map(line => [line.productId, line]));
    cart.forEach(item => {
        const line = latestById.get(item.productId || item.name);
        if(line){ item.productId = line.productId; item.name = line.name; item.price = line.unitPrice; }
    });
    saveCart();
    updateCart();
    return true;
}
async function refreshVoucherQuote(){
    if(!appliedVoucherCode || !cart.length) return;
    const requestId = ++voucherRequestSequence;
    const signature = cartSignature();
    renderVoucherInfo();
    try{
        const quote = await requestServerQuote(appliedVoucherCode);
        if(requestId !== voucherRequestSequence || !acceptServerQuote(quote, signature)) return;
    }catch(error){
        if(requestId !== voucherRequestSequence) return;
        appliedVoucherCode = ""; voucherQuote = null; voucherQuoteCartSignature = "";
        updateCart(); renderVoucherInfo(error.message);
    }
}
async function applyVoucher(){
    const code = voucherInput?.value.trim() || "";
    if(!code){ appliedVoucherCode = ""; voucherQuote = null; voucherQuoteCartSignature = ""; updateCart(); renderVoucherInfo("Masukkan kode voucher terlebih dahulu."); return; }
    if(!cart.length){ renderVoucherInfo("Tambahkan produk ke keranjang sebelum menggunakan voucher."); return; }
    appliedVoucherCode = code; voucherQuote = null; voucherQuoteCartSignature = "";
    const requestId = ++voucherRequestSequence;
    const signature = cartSignature();
    renderVoucherInfo();
    try{
        const quote = await requestServerQuote(code);
        if(requestId !== voucherRequestSequence || !acceptServerQuote(quote, signature)) return;
        appliedVoucherCode = quote.voucherCode;
        if(voucherInput) voucherInput.value = quote.voucherCode;
        renderVoucherInfo(); showToast("Voucher berhasil diverifikasi oleh server.");
    }catch(error){
        if(requestId !== voucherRequestSequence) return;
        appliedVoucherCode = ""; voucherQuote = null; voucherQuoteCartSignature = "";
        updateCart(); renderVoucherInfo(error.message); showToast(error.message);
    }
}
voucherBtn.addEventListener("click", event => {
    event.preventDefault(); event.stopImmediatePropagation(); void applyVoucher();
}, true);
document.getElementById("removeVoucher")?.addEventListener("click", () => {
    voucherRequestSequence += 1; appliedVoucherCode = ""; voucherQuote = null; voucherQuoteCartSignature = "";
    if(voucherInput) voucherInput.value = "";
    updateCart();
});
/* =========================
   CHECKOUT WHATSAPP
========================= */

const checkoutBtn = document.getElementById("checkoutBtn");

async function startServerCheckedOut(){
    if(!cart.length){ showToast("Keranjang masih kosong"); return; }
    const signature = cartSignature();
    const popup = window.open("about:blank", "_blank");
    if(popup) popup.opener = null;
    try{
        const quote = await requestServerQuote(appliedVoucherCode);
        if(signature !== cartSignature()) throw new Error("Keranjang berubah saat total diverifikasi. Periksa kembali sebelum checkout.");
        acceptServerQuote(quote, signature);
        let message = "🍈 *PESANAN EGYA DURIAN* 🍈\n\n";
        quote.lines.forEach(line => {
            message += `${line.name}\n`;
            message += `${line.quantity} x ${formatRupiah(line.unitPrice)} = ${formatRupiah(line.lineSubtotal)}\n\n`;
        });
        message += `Subtotal: ${formatRupiah(quote.subtotal)}\n`;
        if(quote.voucherCode){
            message += `Voucher: ${quote.voucherCode}\n`;
            message += `Diskon: ${quote.discountPercent}%\n`;
            message += `Potongan: ${formatRupiah(quote.discountAmount)}\n`;
        }else message += "Voucher: Tidak digunakan\n";
        message += `\nTOTAL: ${formatRupiah(quote.total)}\n`;
        message += `Pembayaran: ${document.getElementById("payment-method")?.value || "Belum dipilih"}\n\n`;
        message += "Pesanan perlu dikonfirmasi admin. Pesan WhatsApp ini bukan bukti pembayaran.";
        const url = `https://wa.me/${getConfiguredWhatsAppNumber()}?text=${encodeURIComponent(message)}`;
        if(popup) popup.location.href = url;
        else window.location.assign(url);
    }catch(error){
        if(popup && !popup.closed) popup.close();
        showToast(error.message || "Server belum dapat memvalidasi pesanan.");
    }
}
checkoutBtn.addEventListener("click", event => {
    event.preventDefault(); event.stopImmediatePropagation(); void startServerCheckedOut();
}, true);

/* =========================
   PRODUCT MODAL
========================= */

const modal =
document.getElementById(
"productModal"
);

const modalImage =
document.getElementById(
"modalImage"
);

const modalTitle =
document.getElementById(
"modalTitle"
);

const modalPrice =
document.getElementById(
"modalPrice"
);

const closeModal =
document.getElementById(
"closeModal"
);
let currentImages = [];
let currentIndex = 0;

function updateGallery(){

const imageSrc =
currentImages[currentIndex];

modalImage.alt =
`${modalTitle.innerText} - foto produk EGYA DURIAN`;

const counter =
document.getElementById("photoCounter");

if(counter){

counter.innerText =
`${currentIndex+1} / ${currentImages.length}`;

}

// Tampilkan gambar setelah selesai dimuat
const loaderImage = new Image();

loaderImage.onload = () => {

modalImage.src = imageSrc;

};

loaderImage.onerror = () => {

console.error("Gagal memuat gambar:", imageSrc);

};

loaderImage.src = imageSrc;

// Persiapkan foto berikutnya di latar belakang
const nextIndex =
(currentIndex + 1) % currentImages.length;

const nextImage = new Image();

nextImage.src =
currentImages[nextIndex];

}

document
.querySelectorAll(".product-card img")
.forEach(img=>{

img.addEventListener(
"click",
()=>{

const card =
img.closest(".product-card");

currentImages =
JSON.parse(
card.dataset.images
);

currentIndex = 0;

modalTitle.innerText =
card.querySelector("h3")
.innerText;

modalPrice.innerText =
card.querySelector(".price")
.innerText;

updateGallery();

modal.classList.add("show");

});

});

closeModal.addEventListener(
"click",
()=>{

modal.classList.remove("show");

});

modal.addEventListener(
"click",
e=>{

if(e.target === modal){

modal.classList.remove("show");

}

});


/* =========================
   BACK TO TOP
========================= */

const backTop =
document.getElementById(
"backToTop"
);

window.addEventListener(
"scroll",
()=>{

if(window.scrollY > 400){

backTop.style.display =
"block";

}else{

backTop.style.display =
"none";

}

});

backTop.addEventListener(
"click",
()=>{

window.scrollTo({

top:0,
behavior:"smooth"

});

});

/* =========================
   AUTO WELCOME MEMBER
========================= */

const savedMember =
localStorage.getItem(
"memberName"
);

if(savedMember){

setTimeout(()=>{

showToast(
`👋 Selamat Datang ${savedMember}`
);

},1500);

}

/* =========================
   COUNTER ANIMATION
========================= */

const statNumbers =
document.querySelectorAll(
".stat-box h2"
);

function animateCounter(){

statNumbers.forEach(stat=>{

const original =
stat.innerText;

let target =
parseInt(
original.replace(/\D/g,'')
);

if(isNaN(target)) return;

let current = 0;

let increment =
Math.ceil(target / 80);

const interval =
setInterval(()=>{

current += increment;

if(current >= target){

current = target;

clearInterval(interval);

}

if(original.includes("%")){

stat.innerText =
current + "%";

}
else if(
original.includes("+")
){

stat.innerText =
current.toLocaleString() + "+";

}
else{

stat.innerText =
current;

}

},20);

});

}

let counterStarted =
false;

window.addEventListener(
"scroll",
()=>{

const stats =
document.querySelector(
".stats"
);

if(!stats) return;

const position =
stats.getBoundingClientRect()
.top;

if(
position <
window.innerHeight - 100
&& !counterStarted
){

counterStarted = true;

animateCounter();

}

});

/* =========================
   SCROLL FADE EFFECT
========================= */

const observer =
new IntersectionObserver(

entries=>{

entries.forEach(entry=>{

if(entry.isIntersecting){

entry.target.classList.add(
"fade-up"
);

}

});

},

{
threshold:.2
}

);

document
.querySelectorAll(
".product-card,.about,.gallery,.testimonial-card,.faq-item,.contact"
)
.forEach(el=>{

observer.observe(el);

});

/* =========================
   FLOATING EFFECT
========================= */

document
.querySelectorAll(
".hero-btn,.floating-wa"
)
.forEach(el=>{

el.classList.add("float");

});

/* =========================
   SAVE DARK MODE
========================= */

window.addEventListener(
"beforeunload",
()=>{

localStorage.setItem(
"darkMode",
document.body.classList.contains(
"dark"
)
);

});

/* =========================
   RESET CART AFTER SUCCESS
========================= */

function clearCart(){

cart = [];

updateCart();

saveCart();

}

/* =========================
   KEYBOARD SHORTCUT
========================= */

document.addEventListener(
"keydown",
e=>{

if(e.key === "Escape"){

modal.classList.remove(
"show"
);

closeSidebar();

}

});

/* =========================
   PRELOAD IMAGES
========================= */

function preloadImages(){

const images = [

"assets/bghero.webp",
"assets/musangking.webp",
"assets/blackthorn.webp",
"assets/monthong.webp",
"assets/kupas.webp",
"assets/pancake.webp"

];

images.forEach(src=>{

const img =
new Image();

img.src = src;

});

}

preloadImages();

/* =========================
   COPYRIGHT CONSOLE
========================= */

console.log(
"%c🍈 EGYA DURIAN PREMIUM WEBSITE",
"color:#146c2f;font-size:20px;font-weight:bold"
);

console.log(
"%cDeveloped For EGYA DURIAN",
"color:#FFD700;font-size:14px"
);

const galleryPrev =
document.getElementById(
"galleryPrev"
);

const galleryNext =
document.getElementById(
"galleryNext"
);

if(galleryPrev && galleryNext){

galleryNext.addEventListener(
"click",
()=>{

currentIndex++;

if(
currentIndex >=
currentImages.length
){

currentIndex = 0;

}

updateGallery();

});

galleryPrev.addEventListener(
"click",
()=>{

currentIndex--;

if(
currentIndex < 0
){

currentIndex =
currentImages.length - 1;

}

updateGallery();

});

}

const galleryItems =
document.querySelectorAll(".gallery-item");
console.log("galleryItems =", galleryItems.length);

const galleryModal =
document.getElementById("galleryModal");

const galleryModalImage =
document.getElementById("galleryModalImage");
const galleryModalVideo =
document.getElementById("galleryModalVideo");
console.log("galleryModalImage =", galleryModalImage);

console.log("galleryModal =", galleryModal);

const galleryCounter =
document.getElementById("galleryModalCounter");

let galleryIndex = 0;

const galleryImages =
Array.from(galleryItems).map(
img=>img.src
);

console.log(galleryImages);
console.log("galleryImages =", galleryImages.length);


function updateGalleryModal(){

const currentItem =
galleryItems[galleryIndex];

if(currentItem.tagName === "VIDEO"){

galleryModalImage.style.display = "none";

galleryModalVideo.style.display = "block";

galleryModalVideo.src =
currentItem.querySelector("source").src;

galleryModalVideo.load();

galleryModalVideo.muted = true;

galleryModalVideo.play();

}else{

galleryModalVideo.pause();

galleryModalVideo.style.display = "none";

galleryModalImage.style.display = "block";

galleryModalImage.src =
currentItem.src;
galleryModalImage.alt =
currentItem.alt || "Foto galeri EGYA DURIAN";

}

galleryCounter.innerText =
`${galleryIndex+1} / ${galleryImages.length}`;

}

galleryItems.forEach(
(item,index)=>{

item.addEventListener(
"click",
()=>{

document
.querySelectorAll("video")
.forEach(v=>v.pause());

galleryIndex = index;

galleryModal.classList.add(
"show"
);

updateGalleryModal();

});

});

document
.getElementById(
"galleryModalNext"
)
.addEventListener(
"click",
()=>{

galleryIndex++;

if(
galleryIndex >=
galleryImages.length
){

galleryIndex = 0;

}

updateGalleryModal();

});

document
.getElementById(
"galleryModalPrev"
)
.addEventListener(
"click",
()=>{

galleryIndex--;

if(
galleryIndex < 0
){

galleryIndex =
galleryImages.length-1;

}

updateGalleryModal();

});

document
.getElementById(
"closeGallery"
)
.addEventListener(
"click",
()=>{

galleryModalVideo.pause();

galleryModal.classList.remove("show");

});

let startX = 0;

galleryModalImage.addEventListener(
"touchstart",
e=>{

startX =
e.touches[0].clientX;

});

galleryModalImage.addEventListener(
"touchend",
e=>{

const endX =
e.changedTouches[0].clientX;

if(startX - endX > 50){

document
.getElementById(
"galleryModalNext"
)
.click();

}

if(endX - startX > 50){

document
.getElementById(
"galleryModalPrev"
)
.click();

}

});

/* =========================
   HERO FADE SLIDER
========================= */

const heroSlides =
document.querySelectorAll(
".hero-slide"
);

let heroIndex = 0;

if(heroSlides.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(()=>{

heroSlides[heroIndex]
.classList.remove("active");

heroIndex++;

if(
heroIndex >=
heroSlides.length
){
heroIndex = 0;
}

heroSlides[heroIndex]
.classList.add("active");

},4000);
/* =========================
   HERO COUNTER PREMIUM
========================= */

const counters =
document.querySelectorAll(
".counter"
);

let heroCounterStarted = false;

function startCounters(){

if(heroCounterStarted) return;

heroCounterStarted = true;

counters.forEach(counter=>{

const target =
+counter.dataset.target;

let current = 0;

const increment =
target / 120;

const updateCounter = ()=>{

current += increment;

if(current < target){

counter.innerText =
Math.ceil(current);

requestAnimationFrame(
updateCounter
);

}else{

if(target === 5000){

counter.innerText =
"5000+";

}else if(target === 20){

counter.innerText =
"20+";

}else if(target === 100){

counter.innerText =
"100%";

}else{

counter.innerText =
target;

}

}

};

updateCounter();

});

}

const heroSection =
document.querySelector(
".hero"
);

const heroObserver =
new IntersectionObserver(

(entries)=>{

entries.forEach(entry=>{

if(entry.isIntersecting){

startCounters();

}

});

},

{
threshold:0.5
}

);

heroObserver.observe(
heroSection
);
/* =========================
   CONTACT FORM -> WHATSAPP
========================= */

document.getElementById("contactForm").addEventListener("submit", function(e){

e.preventDefault();

const nama = document.getElementById("nama").value;
const kota = document.getElementById("kota").value;
const pesan = document.getElementById("pesan").value;

const nomorWA = getConfiguredWhatsAppNumber();

const text =
`Halo EGYA DURIAN 🍈

Nama: ${nama}
Kota: ${kota}
Pesan:
${pesan}`;

const url =
`https://wa.me/${nomorWA}?text=${encodeURIComponent(text)}`;

window.open(url, "_blank");

});

/* =========================
   END OF SCRIPT.JS BY: Hryntp_
========================= */
