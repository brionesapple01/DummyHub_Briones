
// Displays the shopping cart, receipt, and past orders.
const renderCartView = (container) => {
  const { cart, lastReceipt, pastCarts } = getState();

  const subtotal = cart.reduce(
    (sum, product) => sum + product.price * product.quantity,
    0
  );

  const discount = cart.reduce((sum, product) => {
    const productTotal = product.price * product.quantity;
    const percentage = product.discountPercentage || 0;

    return sum + productTotal * (percentage / 100);
  }, 0);

  const grandTotal = subtotal - discount;

  container.innerHTML = `
    <section class="cart-page">
      <h1>Shopping Cart</h1>

      ${
        cart.length === 0
          ? '<p>Your cart is empty.</p>'
          : `
            <div class="cart-items">
              ${cart.map((product) => `
                <article class="cart-item">
                  <img
                    src="${escapeHTML(product.thumbnail)}"
                    alt="${escapeHTML(product.title)}"
                  >

                  <div>
                    <h2>${escapeHTML(product.title)}</h2>
                    <p>Price: $${Number(product.price).toFixed(2)}</p>
                    <p>Quantity: ${product.quantity}</p>

                    <button
                      type="button"
                      data-action="decrease"
                      data-id="${product.id}"
                    >-</button>

                    <button
                      type="button"
                      data-action="increase"
                      data-id="${product.id}"
                    >+</button>

                    <button
                      type="button"
                      data-action="remove"
                      data-id="${product.id}"
                    >Remove</button>
                  </div>
                </article>
              `).join('')}
            </div>

            <section class="cart-summary">
              <h2>Order Summary</h2>
              <p>Subtotal: $${subtotal.toFixed(2)}</p>
              <p>Discount: -$${discount.toFixed(2)}</p>
              <h2>Grand Total: $${grandTotal.toFixed(2)}</h2>

              <button type="button" id="checkout-button">
                Proceed to Checkout
              </button>
            </section>
          `
      }

      ${
        lastReceipt
          ? `
            <section class="receipt">
              <h2>Checkout Receipt</h2>
              <p>Order ID: ${lastReceipt.id}</p>
              <p>Subtotal: $${Number(lastReceipt.total).toFixed(2)}</p>
              <p>Discounted Total: $${Number(lastReceipt.discountedTotal).toFixed(2)}</p>
              <p>Total Products: ${lastReceipt.totalProducts}</p>
              <p>Total Quantity: ${lastReceipt.totalQuantity}</p>

              <h3>Purchased Products</h3>

              ${lastReceipt.products.map((product) => {
                const productTotal = product.discountedTotal ??
                  (
                    product.total -
                    product.total * (product.discountPercentage || 0) / 100
                  );

                return `
                  <p>
                    ${escapeHTML(product.title)}
                    x ${product.quantity}
                    = $${Number(productTotal).toFixed(2)}
                  </p>
                `;
              }).join('')}
            </section>
          `
          : ''
      }

      <section class="past-orders">
        <h2>Past Orders</h2>

        ${
          pastCarts.length === 0
            ? '<p>No past orders found.</p>'
            : pastCarts.map((order) => `
                <article class="past-order">
                  <h3>Order #${order.id}</h3>
                  <p>Total: $${Number(order.total).toFixed(2)}</p>
                  <p>Discounted Total: $${Number(order.discountedTotal).toFixed(2)}</p>
                  <p>Products: ${order.totalProducts}</p>
                  <p>Quantity: ${order.totalQuantity}</p>
                </article>
              `).join('')
        }
      </section>
    </section>
  `;
};

const cartView = {
  render: renderCartView,

  mount: (container) => {
    container.addEventListener('click', async (event) => {
      const button = event.target.closest('button');

      if (!button) return;

      const action = button.dataset.action;
      const productId = Number(button.dataset.id);

      // Increase, decrease, or remove cart items.
      if (action) {
        const state = getState();
        const cart = state.cart;
        const product = cart.find(item => item.id === productId);

        if (!product) return;

        let updatedCart = cart;
        const updatedStocks = { ...state.productStocks };

        const currentStock =
          updatedStocks[productId] ?? product.stock;

        if (action === 'increase') {
          if (currentStock <= 0) {
            alert('Sorry, this product is out of stock.');
            return;
          }

          updatedCart = cart.map(item =>
            item.id === productId
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );

          updatedStocks[productId] = currentStock - 1;
        }

        else if (action === 'decrease') {
          updatedCart = cart
            .map(item =>
              item.id === productId
                ? { ...item, quantity: item.quantity - 1 }
                : item
            )
            .filter(item => item.quantity > 0);

          updatedStocks[productId] = currentStock + 1;
        }

        else if (action === 'remove') {
          updatedCart = cart.filter(
            item => item.id !== productId
          );

          updatedStocks[productId] = currentStock + product.quantity;
        }

        setState({
          cart: updatedCart,
          productStocks: updatedStocks
        });

        return;
      }

      // Process checkout.
      if (button.id === 'checkout-button') {
        const { cart, auth } = getState();
        const userId = auth.user?.id;

        if (!cart.length) {
          alert('Your cart is empty.');
          return;
        }

        if (!userId) {
          alert('Please log in before checking out.');
          return;
        }

        button.disabled = true;
        button.textContent = 'Processing...';

        try {
          const products = cart.map(product => ({
            id: product.id,
            quantity: product.quantity
          }));

          const receipt = await addCart(userId, products);

          // Keep stock reduced after successful checkout.
          // Only the cart is emptied.
          setState({
            cart: [],
            lastReceipt: receipt
          });

          alert('Checkout successful!');

          const result = await getUserCarts(userId);

          setState({
            pastCarts: result.carts
          });

        } catch (error) {
          alert(error.message);
          button.disabled = false;
          button.textContent = 'Proceed to Checkout';
        }
      }
    });

    // Load the user's past orders.
    const userId = getState().auth.user?.id;

    if (userId) {
      getUserCarts(userId)
        .then(result => {
          setState({
            pastCarts: result.carts
          });
        })
        .catch(error => {
          console.error('Unable to load past orders:', error);
        });
    }

    renderCartView(container);
  }
};
