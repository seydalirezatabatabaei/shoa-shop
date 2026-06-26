import { renderHeader } from "../../components/header.js";
import { renderNavbar } from "../../components/navbar.js";
import { get } from "../../services/service.js";

document.querySelector("#header").innerHTML = renderHeader();
document.querySelector("#navbar").innerHTML = renderNavbar();

let allBrands = [];
let allShoes = [];

let itemsToShow = 7;
let selectedBrand = null;
let searchQuery = "";


// -------------------- BRANDS --------------------

function renderBrands() {
  const container = document.getElementById("brands");

  const visibleBrands = allBrands.slice(0, itemsToShow);

  const htmlContent = visibleBrands
    .map(
      (brand) => `
    <div class="flex flex-col items-center gap-3 p-4 group">
      <div class="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center transition-transform group-hover:scale-105">
        <img src="${brand.logo_url}" alt="${brand.brand_name}" class="w-8 h-8 object-contain">
      </div>
      <h3 class="font-sans text-sm font-medium text-gray-800">${brand.brand_name}</h3>
    </div>
  `
    )
    .join("");

  const loadMoreBtn =
    itemsToShow < allBrands.length
      ? `<div id='loadMoreBtn' class="flex flex-col items-center gap-3 p-4 group cursor-pointer">
      <div class="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center transition-transform group-hover:scale-105">
        <img src="/assets/images/treedots.png" class="w-4 h-4 object-contain">
      </div>
      <h3 class="font-sans text-sm font-medium text-gray-800">More...</h3>
    </div>`
      : "";

  container.innerHTML = htmlContent + loadMoreBtn;

  const btn = document.getElementById("loadMoreBtn");

  if (btn) {
    btn.addEventListener("click", () => {
      itemsToShow += 7;
      renderBrands();
    });
  }
}

// -------------------- FILTER BUTTONS --------------------

function renderBrandFilters() {
  const brandsFilter = document.getElementById("filter-brands");

  const uniqueBrands = [...new Set(allShoes.map((shoe) => shoe.brand))];

  brandsFilter.innerHTML += uniqueBrands
    .map(
      (brand) => `
  <div data-brand="${brand}" 
  class="brand-btn flex items-center justify-center border border-black border-[2px] rounded-[25px] py-[10px] px-[20px] font-inter font-semibold whitespace-nowrap cursor-pointer">
  ${brand}
  </div>
`
    )
    .join("");

  document.querySelectorAll(".brand-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedBrand = btn.dataset.brand;
      renderCard();
    });
  });
}

// -------------------- CARDS --------------------

function renderCard() {
  const cardContainer = document.getElementById("card");
  const mainContainer = document.getElementById('main-container-section');
  const notFoundPage = document.getElementById('notfoundImage');

  let filteredShoes = [...allShoes];

if (selectedBrand && selectedBrand !== "All") {
  filteredShoes = filteredShoes.filter(
    (shoe) => shoe.brand === selectedBrand
  );
}


  if (searchQuery) {
    filteredShoes = filteredShoes.filter((shoe) =>
      shoe.title.toLowerCase().includes(searchQuery)
    
    );
    console.log(filteredShoes)
        
  }
  

  if (filteredShoes.length === 0) {
    
    mainContainer.classList.add("hidden");
    notFoundPage.classList.remove("hidden");
    cardContainer.innerHTML = ""; 
  } else {
  
    mainContainer.classList.remove("hidden");
    notFoundPage.classList.add("hidden");
}
  cardContainer.innerHTML = filteredShoes
    .map(
      (shoe) => `
     
<a href="../products/products.html?id=${shoe.id}" class="flex flex-col gap-2">
  <img src="${shoe.image_urls}">
  
  <div class="font-[Inter] font-bold text-[20px] leading-[100%] tracking-[-0.04em]">
    ${shoe.title}
  </div>

  <div class="font-[Inter] font-semibold text-[16px]">
    $ ${shoe.price.toFixed(2)}
  </div>
</a>
`
    )
    .join("");
}

// -------------------- SEARCH --------------------

function initSearch() {
  const searchInput = document.getElementById("searchInput");

  if (!searchInput) {return};

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.toLowerCase();
    renderCard();
  });
}

// -------------------- INIT --------------------

async function init() {
  try {
    allBrands = await get("/brands");
    allShoes = await get("/shoes");

    renderBrands();
    renderBrandFilters();
    renderCard();
    initSearch();
  } catch (error) {
    console.error(error);
  }
}

init();
