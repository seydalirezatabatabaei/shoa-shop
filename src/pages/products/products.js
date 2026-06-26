import { renderHeader } from "../../components/header.js";
import { renderNavbar } from "../../components/navbar.js";
import { get } from "../../services/service.js";
import { setStorage, getStorage } from "../../utils/storage.js";

// State
let shoe = null;
let quantity = 1;
let selectedSize = 40;
let selectedColor = 0;

async function init() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  shoe = await get(`/shoes/${id}`);
  
  renderProduct();
}

function renderProduct() {
  const container = document.getElementById("shoeId");
  container.innerHTML = `
    <div class="relative max-w-md mx-auto bg-white min-h-screen pb-24">
      <!-- Back & Favorite -->
      <button onclick="history.back()" class="absolute top-6 left-6 z-10 p-2"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg></button>

      <!-- Slider Area -->
      <div class="w-full h-80 bg-gray-100 flex items-center justify-center">
        <img src="${shoe.image_urls}" id="mainImg" class="w-full h-full object-contain p-4">
      </div>

      <div class="p-6 flex gap-4">
            <button id="favBtn" class="absolute top-6 right-6 z-10 p-2"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg></button>

        <h1 class="text-2xl font-bold">${shoe.title}</h1>
        <div class="flex items-center gap-2 mt-2 text-sm text-gray-500">
          <span class="bg-gray-200 px-2 py-1 rounded">${shoe.sold_count} sold</span>
          <span>★ ${shoe.rating}</span>
        </div>

        <p class="mt-4 text-gray-600 text-sm">${shoe.description} <button class="font-bold text-black">view more..</button></p>

        <!-- Sizes -->
        <div class="mt-6">
          <h2 class="font-bold mb-2">Size</h2>
          <div class="flex gap-2" id="sizeContainer">
            ${shoe.sizes.map(s => `
              <button data-size="${s}" class="size-btn w-10 h-10 rounded-full ${s === selectedSize ? 'bg-black text-white' : 'border-gray-300'}">${s}</button>
            `).join('')}
          </div>
        </div>

        <!-- Colors -->
        <div class="mt-6">
          <h2 class="font-bold mb-2">Color</h2>
          <div class="flex gap-3" id="colorContainer">
            ${shoe.colors.map((c, i) => `
              <button data-index="${i}" class="color-btn w-8 h-8 rounded-full border-2 ${i === selectedColor ? 'border-black ring-2 ring-offset-2 ring-black' : 'border-transparent'}" style="background-color: ${c}"></button>
            `).join('')}
          </div>
        </div>

        <!-- Quantity & Total -->
        <div class="mt-8 flex justify-between items-center">
          <div>
            <p class="text-gray-500 text-xs">Total Price</p>
            <p class="text-2xl font-bold" id="totalPrice">$${(shoe.price * quantity).toFixed(2)}</p>
          </div>
          
          <div class="flex items-center gap-4 bg-gray-100 rounded-full px-4 py-2">
            <button id="minus" class="text-xl font-bold">-</button>
            <span id="qty" class="font-bold">${quantity}</span>
            <button id="plus" class="text-xl font-bold">+</button>
          </div>
        </div>

        <button class="w-full mt-6 bg-black text-white py-4 rounded-full font-bold">Add to Cart</button>
      </div>
    </div>
  `;

  addEventListeners();
}

function addEventListeners() {
  // Quantity
  document.getElementById('plus').addEventListener('click', () => { updateQty(1); });
  document.getElementById('minus').addEventListener('click', () => { updateQty(-1); });

  // Sizes
  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      selectedSize = parseInt(e.target.dataset.size);
      renderProduct(); // Re-render to update classes
    });
  });

  // Colors
  document.querySelectorAll('.color-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      selectedColor = parseInt(e.target.dataset.index);
      renderProduct();
    });
  });
  
  // Heart Toggle
  document.getElementById('favBtn').addEventListener('click', (e) => {
    e.currentTarget.classList.toggle('text-red-500');
    e.currentTarget.classList.toggle('fill-red-500');
  });

  const addToCartBtn = document.querySelector('button.w-full.bg-black'); 
  addToCartBtn.addEventListener('click', addToCart);
}

function updateQty(val) {
  quantity = Math.max(1, quantity + val);
  document.getElementById('qty').innerText = quantity;
  document.getElementById('totalPrice').innerText = `$${(shoe.price * quantity).toFixed(2)}`;
}


function addToCart() {
  
  const colorValue = shoe.colors[selectedColor];

  const cartItem = {
    id: shoe.id,
    title: shoe.title,      
    quantity: quantity,
    size: selectedSize,
    color: colorValue,      
    price: shoe.price       
  };


  let cart = getStorage("cart") ? JSON.parse(getStorage("cart")) : [];

 
  const existingIndex = cart.findIndex(item => 
    item.id === cartItem.id && 
    item.size === cartItem.size && 
    item.color === cartItem.color
  );

  if (existingIndex > -1) {
   
    cart[existingIndex].quantity += quantity;
  } else {
 
    cart.push(cartItem);
  }


  setStorage("cart", JSON.stringify(cart));


  console.log(getStorage("cart"))
}

init();
