
let productDetailData = {
  product: null,
  loading: true,
  error: ''
};

// Displays the selected product.
const renderProductDetailView = (container) => {
  const product = productDetailData.product;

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
                  <p>Stock: ${product.stock}</p>

                  <button
                    type="button"
                    id="add-to-cart"
                    data-product-id="${product.id}"
                  >
                    Add to Cart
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

        const currentCart = getState().cart;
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

        setState({ cart: updatedCart });

        alert('Product added to cart!');
      }
    });

    const productId = getState().route.params.id;

    loadProductDetails(container, productId);
  }
};
