import { getStorage, setStorage } from "../../utils/storage.js";
import { get, post } from "../../services/service.js";

console.log(getStorage("cart"));
// --------------------
// State management
// --------------------
let state = {
    step: "checkout",
    selectedPayment: "wallet",
    selectedShipping: "regular",
    selectedAddress: "home"
};
// --------------------
// Re-render app whenever state changes
// --------------------
window.setState = async function (newState) {
    state = { ...state, ...newState };
    await window.render();
};

// --------------------
// Static data
// --------------------
const addresses = {
    home: { label: "Home", tag: "Default", address: "61480 Sunbrook Park, PC 5679" },
    office: { label: "Office", tag: "", address: "6993 Meadow Valley Terra, PC 3637" },
    apartment: { label: "Apartment", tag: "", address: "21833 Clyde Gallagher, PC 4662" },
    parents: { label: "Parent's House", tag: "", address: "5259 Blue Bill Park, PC 4627" }
};

const paymentMethods = [
    { id: "wallet", label: "My Wallet", balance: "$9,379" },
    { id: "paypal", label: "PayPal" },
    { id: "google", label: "Google Pay" },
    { id: "apple", label: "Apple Pay" },
    { id: "mastercard", label: "Mastercard .... 4679" }
];

const shippingOptions = [
    { id: "economy", label: "Economy", arrive: "Dec 20-23", price: 10 },
    { id: "regular", label: "Regular", arrive: "Dec 20-22", price: 15 },
    { id: "cargo", label: "Cargo", arrive: "Dec 19-20", price: 20 },
    { id: "express", label: "Express", arrive: "Dec 18-19", price: 30 }
];

// --------------------
// Helpers
// --------------------
async function getCartProducts() {
    const cart = getStorage("cart") || [];

    if (!cart.length) {
        return [];
    }

    try {
        const productPromises = cart.map((item) => get(`/shoes/${item.id}`));
        const products = await Promise.all(productPromises);
        // --------------------
        // merge product data + cart item data (add cartItem property to each product)
        // --------------------
        return products.map((product, index) => ({
            ...product,
            cartItem: cart[index]
        }));
    } catch (error) {
        console.error(error);
        return [];
    }
}

// --------------------
// Price calculations
// -------------------- 
window.getSubtotal = async function () {
    const items = await getCartProducts();

    return items.reduce((sum, item) => {
        const price = Number(item.price);
        const quantity = Number(item.cartItem.quantity);
        return sum + price * quantity;
    }, 0);
};

window.getShippingPrice = function () {
    return shippingOptions.find((s) => s.id === state.selectedShipping).price;
};

window.getPromo = function () {
    return 175.5;
};

window.getTotal = async function () {
    const subtotal = await window.getSubtotal();
    const shipping = window.getShippingPrice();
    const promo = window.getPromo();
    return subtotal + shipping - promo;
};

// --------------------
// Data -> HTML
// --------------------
async function getStorageToCreateData() {
    const items = await getCartProducts();


    return `
        <div class="p-4 bg-white border-b border-gray-200">
            <h3 class="text-sm font-semibold text-gray-600 mb-4">Order List</h3>
            <div class="space-y-4">
                ${items
            .map((item) => {
                const cartItem = item.cartItem;

                return `
                            <div class="flex gap-4 p-3 bg-gray-100 rounded-lg">
                                <div class="w-16 h-16 bg-gray-300 rounded flex items-center justify-center text-3xl">
                                    <img src="${item.image_urls}" alt="${item.title}" class="w-full h-full object-cover rounded" />
                                </div>

                                <div class="flex flex-col justify-between">
                                    <p class="font-semibold text-sm">${item.title}</p>
                                    <span class="flex items-center gap-2">
                                    
                                        <span 
                                            class="w-3 h-3 rounded-full " 
                                            style="background-color: ${item.colors}">
                                        </span> 
                                    <p class="text-xs text-gray-600">
                                            ${cartItem.color} | Size ${cartItem.size}
                                    </p>                                    </span>
                                    
                                    <p class="font-semibold text-sm mt-1">$${Number(item.price).toFixed(2)}</p>
                                </div>

                                <div class="flex items-center justify-center w-8 h-8 bg-white rounded text-xs font-semibold">
                                    ${cartItem.quantity}
                                </div>
                            </div>
                        `;
            })
            .join("")}
            </div>
        </div>
    `;
}
// --------------------
// Render functions
// --------------------
window.renderHeader = function (title) {
    return `
        <div class="sticky top-0 bg-white border-b border-gray-200 px-4 py-4 flex items-center justify-between">
            <button onclick="window.setState({step: 'checkout'})" class="text-2xl"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg></button>
            <h1 class="text-xl font-semibold">${title}</h1>
            <div class="w-8"></div>
        </div>
    `;
};

window.renderCheckout = async function () {
    const subtotal = await window.getSubtotal();
    const shipping = window.getShippingPrice();
    const promo = window.getPromo();
    const total = subtotal + shipping - promo;
    const orderListHtml = await getStorageToCreateData();

    return `
        ${window.renderHeader("Checkout")}
        <div class="pb-24">
            <!-- Shipping Address Section -->
            <div class="p-4 bg-white border-b border-gray-200">
                <h3 class="text-sm font-semibold text-gray-600 mb-3">Shipping Address</h3>
                <div class="flex items-center justify-between cursor-pointer" onclick="window.setState({step: 'address'})">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-white text-lg">📍</div>
                        <div>
                            <p class="font-semibold text-sm">${addresses[state.selectedAddress].label}</p>
                            <p class="text-xs text-gray-500">${addresses[state.selectedAddress].address}</p>
                        </div>
                    </div>
                    <button class="text-gray-400">✏️</button>
                </div>
            </div>

            <!-- Order List Section -->
            ${orderListHtml}

            <!-- Shipping Section -->
            <div class="p-4 bg-white border-b border-gray-200">
                <h3 class="text-sm font-semibold text-gray-600 mb-3">Choose Shipping</h3>
                <div class="flex items-center justify-between cursor-pointer" onclick="window.setState({step: 'shipping'})">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-white text-lg">📦</div>
                        <div>
                            <p class="font-semibold text-sm">${shippingOptions.find((s) => s.id === state.selectedShipping)?.label}</p>
                            <p class="text-xs text-gray-500">
                                Estimated Arrival, ${shippingOptions.find((s) => s.id === state.selectedShipping)?.arrive}
                            </p>
                        </div>
                    </div>
                    <button class="text-gray-400">✏️</button>
                </div>
            </div>

            <!-- Promo Code Section -->
            <div class="p-4 bg-white border-b border-gray-200">
                <h3 class="text-sm font-semibold text-gray-600 mb-3">Promo Code</h3>
                <div class="flex items-center gap-2">
                    <div class="flex-1 bg-black text-white rounded-full px-4 py-2 text-xs font-semibold flex items-center justify-between">
                        <span>Discount 30% Off</span>
                        <span>✕</span>
                    </div>
                    <button class="w-10 h-10 border border-gray-300 rounded-full flex items-center justify-center text-lg">+</button>
                </div>
            </div>

            <!-- Price Summary -->
            <div class="p-4 bg-white">
                <div class="space-y-3">
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Amount</span>
                        <span class="font-semibold">$${subtotal.toFixed(2)}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Shipping</span>
                        <span class="font-semibold">$${shipping.toFixed(2)}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Promo</span>
                        <span class="font-semibold text-red-600">-$${promo.toFixed(2)}</span>
                    </div>
                    <div class="border-t border-gray-200 pt-3 flex justify-between">
                        <span class="font-semibold">Total</span>
                        <span class="font-bold text-lg">$${total.toFixed(2)}</span>
                    </div>
                </div>
            </div>

            <!-- Continue Button -->
            <div class="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200">
                <button onclick="window.setState({step: 'payment'})" class="w-full bg-black text-white font-semibold py-3 rounded-full">
                    Continue to Payment →
                </button>
            </div>
        </div>
    `;
};

window.renderAddress = function () {
    return `
        ${window.renderHeader("Shipping Address")}
        <div class="pb-24">
            <div class="p-4 space-y-3">
    
                ${Object.entries(addresses)
            .map(
                ([key, addr]) => `
                    <div class="p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50" onclick="window.setState({selectedAddress: '${key}'})">
                        <div class="flex items-start gap-3">
                            <div class="w-6 h-6 rounded-full border-2 border-gray-400 mt-1 flex items-center justify-center">
                                ${state.selectedAddress === key ? '<div class="w-4 h-4 rounded-full bg-gray-800"></div>' : ""}
                            </div>
                            <div class="flex-1">
                                <div class="flex items-center gap-2">
                                    <p class="font-semibold text-sm">${addr.label}</p>
                                    ${addr.tag ? `<span class="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">${addr.tag}</span>` : ""}
                                </div>
                                <p class="text-xs text-gray-600 mt-1">${addr.address}</p>
                            </div>
                        </div>
                    </div>
                `
            )
            .join("")}
            </div>
            <div class="p-4">
                <button class="w-full border border-gray-300 text-gray-700 font-semibold py-3 rounded-full">
                    Add New Address
                </button>
            </div>
            <div class="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200">
                <button onclick="window.setState({step: 'checkout'})" class="w-full bg-black text-white font-semibold py-3 rounded-full">
                    Apply
                </button>
            </div>
        </div>
    `;
};

window.renderShipping = function () {
    return `
        ${window.renderHeader("Choose Shipping")}
        <div class="pb-24">
            <div class="p-4 space-y-4">
                ${shippingOptions
            .map(
                (option) => `
                    <div class="p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50" onclick="window.setState({selectedShipping: '${option.id}'})">
                        <div class="flex items-center justify-between">
                            <div class="flex items-start gap-3 flex-1">
                                <div class="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center text-white text-xl">
                                    ${option.id === "economy" ? "📦" : option.id === "cargo" ? "🚚" : option.id === "express" ? "🚀" : "📦"}
                                </div>
                                <div>
                                    <p class="font-semibold text-sm">${option.label}</p>
                                    <p class="text-xs text-gray-600">Estimated Arrival, ${option.arrive}</p>
                                </div>
                            </div>
                            <div class="text-right">
                                <p class="font-semibold text-sm">$${option.price}</p>
                                <div class="w-6 h-6 rounded-full border-2 border-gray-400 mt-2 flex items-center justify-center mx-auto">
                                    ${state.selectedShipping === option.id ? '<div class="w-4 h-4 rounded-full bg-gray-800"></div>' : ""}
                                </div>
                            </div>
                        </div>
                    </div>
                `
            )
            .join("")}
            </div>
            <div class="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200">
                <button onclick="window.setState({step: 'checkout'})" class="w-full bg-black text-white font-semibold py-3 rounded-full">
                    Apply
                </button>
            </div>
        </div>
    `;
};

window.renderPayment = function () {
    return `
        ${window.renderHeader("Payment Methods")}
        <div class="pb-24">
            <div class="p-4 text-sm text-gray-600 mb-4">
                Select the payment method you want to use.
            </div>
            <div class="p-4 space-y-3">
                ${paymentMethods
            .map(
                (method) => `
                    <div class="p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50" onclick="window.setState({selectedPayment: '${method.id}'})">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center gap-3">
                                <div class="text-xl">
                                    ${method.id === "wallet" ? "💳" : method.id === "paypal" ? "🅿️" : method.id === "google" ? "🔤" : method.id === "apple" ? "🍎" : "💳"}
                                </div>
                                <div>
                                    <p class="font-semibold text-sm">${method.label}</p>
                                    ${method.balance ? `<p class="text-xs text-gray-600">${method.balance}</p>` : ""}
                                </div>
                            </div>
                            <div class="w-6 h-6 rounded-full border-2 border-gray-400 flex items-center justify-center">
                                ${state.selectedPayment === method.id ? '<div class="w-4 h-4 rounded-full bg-gray-800"></div>' : ""}
                            </div>
                        </div>
                    </div>
                `
            )
            .join("")}
            </div>
            <div class="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200">
                <button onclick="window.setState({step: 'success'})" class="w-full bg-black text-white font-semibold py-3 rounded-full">
                    Confirm Payment
                </button>
            </div>
        </div>
    `;
};

window.renderSuccess = async function () {
    try {
    const cart = getStorage("cart") || [];
     const productPromises = cart.map((item) => get(`/shoes/${item.id}`));
    const productsData = await Promise.all(productPromises);

    const totalPrice = cart.reduce((sum, item, index) => {
      const product = productsData[index];
      return sum + (product.price / 10000) * item.quantity;
    }, 0);

    const orderData = {
      items: cart.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
      })),
      totalPrice: Number(totalPrice.toFixed(2)),
    };

    await post("/orders", orderData);

    setStorage("cart", []); // Clear the cart after successful order

    return `
        ${window.renderHeader("Order Successful")}
        <div class="flex flex-col items-center justify-center min-h-screen py-8">
            <div class="w-40 h-40 rounded-full bg-gray-800 flex items-center justify-center text-6xl mb-8 relative">
                <div class="absolute inset-0 rounded-full bg-gray-800 opacity-10"></div>
                🛒
            </div>
            <h2 class="text-2xl font-bold mb-2">Order Successful!</h2>
            <p class="text-gray-600 text-center mb-8">You have successfully made order</p>
            <div class="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 space-y-3">
                <button onclick="window.handleViewOrder()" class="w-full bg-black text-white font-semibold py-3 rounded-full">
                    View Order
                </button>
                <button class="w-full border border-gray-300 text-gray-700 font-semibold py-3 rounded-full">
                    View E-Receipt
                </button>
            </div>
        </div>
    `;
}catch (error) {
    console.error("renderSuccess error:", error);
    return `
        <div class="p-4 text-center text-red-500">
            Failed to complete order.
        </div>
    `;
}};

window.handleViewOrder = async function () {
    try { window.location.href = "../../pages/orders/orders.html";}
    catch (error) {
        console.error("Error occurred while viewing order:", error);
    }
};



// --------------------
// Main render
// --------------------
window.render = async function () {
    let content = "";

    switch (state.step) {
        case "checkout":
            content = await window.renderCheckout();
            break;
        case "address":
            content = window.renderAddress();
            break;
        case "shipping":
            content = window.renderShipping();
            break;
        case "payment":
            content = window.renderPayment();
            break;
        case "success":
            content = await window.renderSuccess();
            break;
        default:
            content = await window.renderCheckout();
    }

    document.getElementById("app").innerHTML = content;
};


// Initial render
window.render();
