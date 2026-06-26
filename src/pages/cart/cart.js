import { renderHeader } from "../../components/header.js";
import { renderNavbar } from "../../components/navbar.js";
import { getStorage, setStorage } from "../../utils/storage.js";
import { get, post } from "../../services/service.js";

const totalPriceElement = document.getElementById("cart-total-price");
const checkoutBtn = document.getElementById("checkout-btn");


// Initialize UI
document.querySelector("#header").innerHTML = renderHeader();
document.querySelector("#navbar").innerHTML = renderNavbar();

const shoeContainer = document.getElementById("shoe-cart-container");

// Modal elements
const modal = document.getElementById("modal-cart");
const btnCancel = document.getElementById("cancel-remove-btn");
const btnRemove = document.getElementById("confirm-remove-btn");

const modalImage = document.getElementById("modal-image");
const modalTitle = document.getElementById("modal-title");
const modalColor = document.getElementById("modal-color");
const modalSize = document.getElementById("modal-size");
const modalPrice = document.getElementById("modal-price");
const modalQty = document.getElementById("modal-qty");

const modalPlus = document.getElementById("modal-plus");
const modalMinus = document.getElementById("modal-minus");

let itemPendingActionIndex = null;

async function renderCart() {
  const cart = getStorage("cart") || [];

  if (cart.length === 0) {
    shoeContainer.innerHTML = `
      <p class="text-center mt-10 text-gray-500">
        Your cart is empty!
      </p>
    `;
    return;
  }

  // Fetch product details for each item in the cart and wait for all promises to resolve
  const productPromises = cart.map((item) => get(`/shoes/${item.id}`));
  const productsData = await Promise.all(productPromises);

  shoeContainer.innerHTML = cart
    .map((item, index) => {
      const product = productsData[index];

      const totalPrice = ((product.price) * item.quantity).toFixed(2);

      return `
        <div class="flex w-full items-center p-4 ">
          <span class="w-1/3">
            <img 
              src="${product.image_urls}" 
              alt="${product.title}" 
              class="rounded-xl"
            >
          </span>

          <span class="flex flex-col gap-3 flex-1 px-4">
            <span class="flex justify-between items-center">
              <h1 class="text-xl font-semibold">
                ${product.title}
              </h1>

              <button class="remove-btn" data-index="${index}">
                <img 
                  class="w-[18px]" 
                  src="/assets/icons/trash (1).svg" 
                  alt="remove"
                >
              </button>
            </span>

            <span class="flex items-center gap-4">
              <span class="flex items-center gap-1 text-gray-400">
                <span 
                  class="w-3 h-3 rounded-full border" 
                  style="background-color: ${item.color}"
                ></span>
                Color
              </span>

              <p class="border-l px-3 text-gray-400">
                size = ${item.size}
              </p>
            </span>

            <span class="flex justify-between items-center w-full">
              <p class="text-2xl font-extrabold">
                $${totalPrice}
              </p>

              <div class="flex items-center gap-4 bg-gray-100 rounded-full px-4 py-2">
                <button class="minus-btn text-xl font-bold" data-index="${index}">
                  -
                </button>

                <span class="font-bold">
                  ${item.quantity}
                </span>

                <button class="plus-btn text-xl font-bold" data-index="${index}">
                  +
                </button>
              </div>
            </span>
          </span>
        </div>
      `;
    })
    .join("");

    await updateCartTotal();

  attachEventListeners();
}

async function openModal(index) {
  itemPendingActionIndex = Number(index);

  const cart = getStorage("cart") || [];
  const item = cart[itemPendingActionIndex];

  if (!item) return;

  const product = await get(`/shoes/${item.id}`);

  const totalPrice = ((product.price) * item.quantity).toFixed(2);

  modalImage.src = product.image_urls;
  modalImage.alt = product.title;

  modalTitle.textContent = product.title;
  modalColor.textContent = `Color: ${item.color}`;
  modalSize.textContent = `Size = ${item.size}`;
  modalQty.textContent = item.quantity;
  modalPrice.textContent = `$${totalPrice}`;

  modal.classList.remove("hidden");
}

function closeModal() {
  modal.classList.add("hidden");
  itemPendingActionIndex = null;
}

function removePendingItem() {
  if (itemPendingActionIndex === null) return;

  const cart = getStorage("cart") || [];

  cart.splice(itemPendingActionIndex, 1);

  setStorage("cart", cart);

  closeModal();
  renderCart();
}

function attachEventListeners() {
  document.querySelectorAll(".plus-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = Number(e.target.dataset.index);
      const cart = getStorage("cart") || [];

      cart[index].quantity += 1;

      setStorage("cart", cart);
      renderCart();
    });
  });

  document.querySelectorAll(".minus-btn").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      const index = Number(e.target.dataset.index);
      const cart = getStorage("cart") || [];

      if (cart[index].quantity === 1) {
        await openModal(index);
        return;
      }

      cart[index].quantity -= 1;

      setStorage("cart", cart);
      renderCart();
    });
  });

  document.querySelectorAll(".remove-btn").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      const index = Number(e.target.closest(".remove-btn").dataset.index);

      await openModal(index);
    });
  });
}

btnCancel.addEventListener("click", closeModal);
btnRemove.addEventListener("click", removePendingItem);

modalPlus.addEventListener("click", async () => {
  if (itemPendingActionIndex === null) return;

  const cart = getStorage("cart") || [];

  cart[itemPendingActionIndex].quantity += 1;

  setStorage("cart", cart);

  await openModal(itemPendingActionIndex);
  renderCart();
});

modalMinus.addEventListener("click", async () => {
  if (itemPendingActionIndex === null) return;

  const cart = getStorage("cart") || [];
  const item = cart[itemPendingActionIndex];

  if (item.quantity === 1) {
    return;
  }

  item.quantity -= 1;

  setStorage("cart", cart);

  await openModal(itemPendingActionIndex);
  renderCart();
});


async function updateCartTotal() {
  const cart = getStorage("cart") || [];

  if (cart.length === 0) {
    totalPriceElement.textContent = "$0.00";
    return;
  }

  const productPromises = cart.map((item) => get(`/shoes/${item.id}`));
  const productsData = await Promise.all(productPromises);

  const total = cart.reduce((sum, item, index) => {
    const product = productsData[index];
    return sum + (product.price) * item.quantity;
  }, 0);

  totalPriceElement.textContent = `$${total.toFixed(2)}`;
}


async function handleCheckout() {
  const cart = getStorage("cart") || [];

  if (cart.length === 0) {
    window.location.href = "../../pages/checkout/checkout.html";
    return;
  }

  try {
   

    window.location.href = "../../pages/checkout/checkout.html";

    
    renderCart();
  } catch (error) {
    console.error("Checkout failed:", error);
    window.location.href = "../../pages/checkout/checkout.html";
  }
}


checkoutBtn.addEventListener("click", handleCheckout);



renderCart();
