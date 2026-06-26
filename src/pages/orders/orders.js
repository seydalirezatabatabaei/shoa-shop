import { renderHeader } from "../../components/header.js";
import { renderNavbar } from "../../components/navbar.js";
import { get } from "../../services/service.js";

document.querySelector("#header").innerHTML = renderHeader();
document.querySelector("#navbar").innerHTML = renderNavbar();

const orderContainer = document.querySelector("#shoe-cart-container");

async function renderOrderItems() {
  try {
    orderContainer.innerHTML = "<p class='p-4'>Loading...</p>";

    const orders = await get("/orders");

    if (!orders || !orders.length) {
      orderContainer.innerHTML = "<p class='p-4'>No orders found.</p>";
      return;
    }

    orderContainer.innerHTML = "";

    for (const order of orders) {
      const orderItems = order.items || [];

      if (!orderItems.length) continue;

      orderContainer.innerHTML += `
        <div class="p-4 bg-gray-50 rounded-2xl mb-4">
          <div class="flex justify-between items-center mb-3">
            <h2 class="text-lg font-bold text-gray-800">Order #${order.id}</h2>
            <span class="text-sm text-gray-500">Total: $${order.totalPrice}</span>
          </div>

          <div id="order-${order.id}"></div>
        </div>
      `;

      const singleOrderContainer = document.querySelector(`#order-${order.id}`);

      for (const item of orderItems) {
        const productInfo = await get(`/shoes/${item.id}`);

        singleOrderContainer.innerHTML += `
          <div class="flex w-full gap-4 p-4 border-b border-gray-200">
            <span class="w-1/3 bg-white rounded-2xl flex items-center justify-center">
              <img src="${productInfo.image_urls?.[0] || ""}" alt="${productInfo.title}" class="w-full h-auto object-contain">
            </span>

            <span class="flex flex-col gap-2 flex-1">
              <h1 class="text-xl font-bold text-gray-800">${productInfo.title}</h1>

              <div class="flex items-center gap-2 text-sm text-gray-400">
                <span class="flex items-center gap-1">
                  <span class="w-3 h-3 rounded-full border" style="background-color: ${item.color}"></span>
                  Color
                </span>
                <p class="border-l pl-2">Size = ${item.size}</p>
                <p class="border-l pl-2">Qty = ${item.quantity}</p>
              </div>

              <span class="bg-gray-100 text-gray-700 text-xs font-medium px-3 py-1 rounded-lg w-fit mt-1">
                In Delivery
              </span>

              <div class="flex justify-between items-center w-full mt-2">
                <p class="text-xl font-extrabold">$${(productInfo.price * item.quantity).toFixed(2)}</p>
                <button class="bg-black text-white rounded-full px-5 py-2 text-xs font-bold shadow-lg">
                  Track Order
                </button>
              </div>
            </span>
          </div>
        `;
      }
    }
  } catch (error) {
    console.error("Render orders error:", error);
    orderContainer.innerHTML = "<p class='p-4 text-red-500'>Failed to load orders.</p>";
  }
}

renderOrderItems();
