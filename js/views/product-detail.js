
let productDetailData = {
  product: null,
  loading: true,
  error: ''
};

// Displays the selected product.
const renderProductDetailView = (container) => {
  const product = productDetailData.product;

  const productStocks = getState().productStocks;

  const currentStock = product
    ? (productStocks[product.id] ?? product.stock)
    : 0;

  container.innerHTML = `
    <section class="product-detail-page">
      ${
        productDetailData.loading
          ? '<p>Loading product details...</p>'
          : productDetailData.error
            ? `<p>${escapeHTML(productDetailData.error)}</p>`
            : `
              <div class="product-detail">
                <img
                  src="${escapeHTML(product.thumbnail)}"
                  alt="${escapeHTML(product.title)}"
                >

                <div class="product-info">
                  <h1>${escapeHTML(product.title)}</h1>
                  <p>${escapeHTML(product.description)}</p>
                  <h2>$${product.price}</h2>
                  <p>Category: ${escapeHTML(product.category)}</p>
                  <p>Brand: ${escapeHTML(product.brand || 'Not available')}</p>
                  <p>Rating: ${product.rating}</p>
                  <p>Stock: ${currentStock}</p>

                  <button
                    type="button"
                    id="add-to-cart"
                    data-product-id="${product.id}"
                    ${currentStock <= 0 ? 'disabled' : ''}
                  >
                    ${currentStock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            `
      }

      <a href="#/shop">Back to Shop</a>
    </section>
  `;
};

// Gets the selected product from DummyJSON.
const loadProductDetails = async (container, productId) => {
  productDetailData = {
    product: null,
    loading: true,
    error: ''
  };

  renderProductDetailView(container);

  try {
    const product = await request(`/products/${productId}`);

    productDetailData.product = product;
    productDetailData.loading = false;
  } catch (error) {
    productDetailData.loading = false;
    productDetailData.error = error.message;
  }

  renderProductDetailView(container);
};

// Product details view functions.
const productDetailView = {
  render: renderProductDetailView,

  mount: (container) => {
    container.addEventListener('click', (event) => {
      if (event.target.id === 'add-to-cart') {
        const product = productDetailData.product;

        if (!product) {
          return;
        }

        const state = getState();
        const currentStock =
          state.productStocks[product.id] ?? product.stock;

        if (currentStock <= 0) {
          alert('Sorry, this product is out of stock.');
          return;
        }

        const currentCart = state.cart;
        const existingProduct = currentCart.find(
          (item) => item.id === product.id
        );

        let updatedCart;

        if (existingProduct) {
          updatedCart = currentCart.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        } else {
          updatedCart = [
            ...currentCart,
            { ...product, quantity: 1 }
          ];
        }

        const updatedStocks = {
          ...state.productStocks,
          [product.id]: currentStock - 1
        };

        setState({
          cart: updatedCart,
          productStocks: updatedStocks
        });

        alert('Product added to cart!');
      }
    });

    const productId = getState().route.params.id;

    loadProductDetails(container, productId);
  }
};
