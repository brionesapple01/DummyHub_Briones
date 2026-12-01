
let shopData = {
  products: [],
  loading: true,
  error: ''
};

// Displays the products.
const renderShopView = (container) => {
  container.innerHTML = `
    <section class="shop-page">
      <h1>Shop</h1>
      <p>Explore products from DummyHub.</p>

      <input
        type="text"
        id="product-search"
        placeholder="Search products..."
      >

      <select id="product-sort">
        <option value="">Default Order</option>
        <option value="low-high">Price: Low to High</option>
        <option value="high-low">Price: High to Low</option>
      </select>

      ${
        shopData.loading
          ? '<p>Loading products...</p>'
          : shopData.error
            ? `<p>${escapeHTML(shopData.error)}</p>`
            : `
              <div class="product-grid">
                ${shopData.products.map((product) => `
                  <article
                    class="product-card"
                    data-price="${product.price}"
                  >
                    <img
                      src="${escapeHTML(product.thumbnail)}"
                      alt="${escapeHTML(product.title)}"
                    >

                    <h2>${escapeHTML(product.title)}</h2>
                    <p>$${product.price}</p>
                    <p>${escapeHTML(product.category)}</p>

                    <a href="#/shop/${product.id}">
                      View Product
                    </a>
                  </article>
                `).join('')}
              </div>
            `
      }
    </section>
  `;
};

// Gets products from DummyJSON.
const loadProducts = async (container) => {
  shopData = {
    products: [],
    loading: true,
    error: ''
  };

  renderShopView(container);

  try {
    const data = await request('/products?limit=20');

    shopData.products = data.products;
    shopData.loading = false;
  } catch (error) {
    shopData.loading = false;
    shopData.error = error.message;
  }

  renderShopView(container);
};

// Handles search and sorting.
const shopView = {
  render: renderShopView,

  mount: (container) => {

    // Product search.
    container.addEventListener('input', (event) => {
      if (event.target.id !== 'product-search') {
        return;
      }

      const searchText = event.target.value.toLowerCase();
      const productCards = container.querySelectorAll('.product-card');

      productCards.forEach((card) => {
        const productInfo = card.textContent.toLowerCase();

        card.style.display = productInfo.includes(searchText)
          ? ''
          : 'none';
      });
    });

    // Product sorting.
    container.addEventListener('change', (event) => {
      if (event.target.id !== 'product-sort') {
        return;
      }

      const productGrid = container.querySelector('.product-grid');

      if (!productGrid) {
        return;
      }

      const productCards = Array.from(
        productGrid.querySelectorAll('.product-card')
      );

      productCards.sort((a, b) => {
        const priceA = Number(a.dataset.price);
        const priceB = Number(b.dataset.price);

        if (event.target.value === 'low-high') {
          return priceA - priceB;
        }

        if (event.target.value === 'high-low') {
          return priceB - priceA;
        }

        return 0;
      });

      productCards.forEach((card) => {
        productGrid.appendChild(card);
      });
    });

    loadProducts(container);
  }
};
