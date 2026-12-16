const CART_KEY = "nexcart_cart";
const USER_KEY = "nexcart_user";
const USERS_KEY = "nexcart_users";
//inventory is stored in local storage for now
const INVENTORY_KEY = "nexcart_inventory"

const store = {
  getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); } catch { return []; }
  },
  setCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
  },
  getUser() {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || "null"); } catch { return null; }
  },
  setUser(user) {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  },
  getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); } catch { return []; }
  },
  setUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },
  getInventory() {
    try { return JSON.parse(localStorage.getItem(INVENTORY_KEY) || "[]"); } catch { return []; }
  },
  setInventory(products) {
    localStorage.setItem(INVENTORY_KEY, JSON.stringify(products));
  }
}

store.setUsers(nexcart_users) //sets premade user accounts listed in data.js
store.setInventory(PRODUCTS) //sets nexcart inventory, defined in data.js in local storage

async function updateAccountNavLabel() {

    const accountLink = document.querySelector(
        '[data-nav="account"]'
    );

    const adminLink = document.querySelector(
        '[data-nav="admin"]'
    );

    // Hide admin link by default
    if (adminLink) {
        adminLink.hidden = true;
    }

    try {
        const response = await fetch("./api/get_user.php");
        const result = await response.json();

        if (response.ok && result.success) {

            // Update account navigation
            if (accountLink) {
                accountLink.textContent = "My Account";
            }

            // Show admin link only to administrators
            if (adminLink) {
                adminLink.hidden = result.user.role !== "admin";
            }

        }
        else if (response.status === 401) {

            // User is not logged in
            if (accountLink) {
                accountLink.textContent = "Login/Signup";
            }

        }

    } catch (error) {
        console.error("Unable to check login status:", error);
    }
}

function money(n) {
  return "₱" + Number(n).toLocaleString("en-PH");
}

function toast(msg) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

async function updateCartCount() {
    try {
        const response = await fetch("./api/cart.php");
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error("Failed to retrieve cart.");
        }

        const count = result.cart.reduce(
            (sum, item) => sum + Number(item.quantity),
            0
        );

        document.querySelectorAll(".cart-count").forEach((n) => {
            n.textContent = count;
        });

    } catch (error) {
        console.error(error);
    }
}

async function addToCart(id) {
    try {
        const response = await fetch("./api/cart.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                product_id: id,
                quantity: 1
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            toast(result.message || "Unable to add product to cart.");
            return;
        }

        // Retrieve product information for the toast
        const cartResponse = await fetch("./api/cart.php");
        const cartResult = await cartResponse.json();

        const product = cartResult.cart.find(
            p => Number(p.id) === Number(id)
        );

        if (product) {
            toast(product.name + " added to cart");
        }

        updateCartCount();

    } catch (error) {
        console.error(error);
        toast("Unable to add product to cart.");
    }
}


function parseHash() {
  const raw = location.hash.replace(/^#/, "") || "/";
  const [pathPart, queryPart] = raw.split("?");
  const params = new URLSearchParams(queryPart || "");
  return { path: pathPart || "/", params };
}

function setActiveNav(page) {
  document.querySelectorAll(".main-nav a").forEach((a) => {
    a.classList.toggle("active", a.dataset.nav === page);
  });
}

// function to display products in a neat container
function productCard(p) {
  return `
    <article class="card">
      <div class="thumb"><img src="${p.image_path}" alt="${p.name}"></div>
      <div class="card-body">
        <span class="badge">${p.category}</span>
        <h3>${p.name}</h3>
        <div class="meta">${p.description} · ${p.product_condition} · ${p.warranty} warranty</div>
        <div class="price">${money(p.price)}</div>
        <div class="actions">
          <a class="btn-ghost" href="#/product/${p.id}" data-link>View</a>
          ${p.stock_qty
            ? `<button class="btn" data-add="${p.id}">Add to cart</button>`
            : `<button class="btn-ghost" disabled>Out of stock</button>`}
        </div>
      </div>
    </article>
  `;
}

/***** RENDER FUNCTIONS *****/

function renderHome() {
  setActiveNav("home");
  return `
    <!-- HERO SLIDER -->

    <section class="hero-slider">
      <div class="slide" id="hero-slide"></div>
      <div class="dots" id="hero-dots"></div>
    </section>

    <!-- FEATURED PRODUCTS -->

    <div class="wrap">
      <h2 class="section-title">Best Sellers</h2>
      <div class="grid" id="best-sellers-container"> </div>
      <h2 class="section-title">Gaming Laptops</h2>
      <div class="grid" id ="gaming-laptops-container"> </div>
      
    <!-- STATS -->

      <div class="stats">
        <div><strong>50+</strong>Quality Checks</div>
        <div><strong>3 year+</strong>Full Warranty</div>
      </div>
      
    <!-- TESTIMONIES -->

      <h2 class="section-title">The New Standard for Refurbished Tech</h2>
      <div class="quotes">
        <div class="quote">“Sold my laptop easily. Pickup was smooth and payment was instant.”<br><br><b>Rahul Verma</b> · Cebu</div>
        <div class="quote">“Great staff and fast service. Amazing experience with Nexcart!”<br><br><b>Suman Roy</b> · Cebu</div>
        <div class="quote">“Got the best price for my old laptop. Pickup was on time.”<br><br><b>Amit Sharma</b> · Cebu</div>
        <div class="quote">“Very professional and smooth process. Highly recommended!”<br><br><b>Neha Gupta</b> · Cebu</div>
      </div>
      
      <!-- FAQs -->

      <h2 class="section-title">Frequently Asked Questions</h2>
      <div class="faq" id="faq-list">
          Loading FAQs...
      </div>
  `;
}

//generate the html struct in which products will be shown
function renderShop(params) {
  setActiveNav("shop");

  return `
    <div class="wrap">

      <!-- SHOP -->

      <h1>Shop</h1>

      <div class="shop-bar">
        <div class="filters" id="shop-filters"> </div>

        <select id="sort">
          <option value="menu">Default sorting</option>
          <option value="latest">Sort by latest</option>
          <option value="price">Sort by price: low to high</option>
          <option value="price-desc">Sort by price: high to low</option>
        </select>
      </div>
      
      <!-- ex. showing results for (insert category) -->
      <p id="shop-query"> </p>
    
      <!-- DISPLAY PRODUCT CARDS -->

      <div class="grid" id="shop-container"> </div>
    </div>
  `;
}


function renderProduct() {
  setActiveNav("shop");

  return `
      <div class="wrap sell-hero" id="product-container">
          <p>Loading product...</p>
      </div>
  `;
}

function renderSell() {
  setActiveNav("sell");
  return `
    <div class="wrap">
      <section class="sell-hero">
        <div>
          <h1>Sell Old Laptop in Cebu</h1>
          <p class="perk">⚡ Free Same-Day Pickup</p>
          <p class="perk">💰 Instant Cash Payment</p>
          <p class="perk">🔒 100% Secure Data Wipe</p>
          <div class="cta-row">
            <a class="btn" href="#quote">Get instant quote</a>
          </div>
        </div>
        <div class="hero-art">Get a fair price<br>for your used laptop</div>
      </section>
      <h2 class="section-title">How Nexcart Works</h2>
      <div class="steps">
        <div class="step"><div class="num">1</div><h3>Get a quick quote</h3><p>Select your laptop or MacBook and share its condition to receive a fair price instantly.</p></div>
        <div class="step"><div class="num">2</div><h3>Schedule a free pickup</h3><p>Choose a convenient time and our trained executive will collect the device from your doorstep.</p></div>
        <div class="step"><div class="num">3</div><h3>Receive instant payment</h3><p>After quick verification, get paid immediately via cash or bank transfer with no hidden charges.</p></div>
      </div>
      <h2 class="section-title" id="quote">Instant valuation</h2>
      <form class="form" id="sell-form">
        <label>Model</label>
        <select name="model">${Object.keys(SELL_BASE).map((m) => `<option>${m}</option>`).join("")}</select>
        <label>RAM</label>
        <select name="ram"><option>8GB</option><option>16GB</option><option>32GB</option></select>
        <label>Condition</label>
        <select name="condition"><option>Excellent</option><option>Good</option><option>Fair</option></select>
        <label>Your name</label>
        <input name="name" required placeholder="Full name" />
        <label>Phone</label>
        <input name="phone" required placeholder="10-digit mobile" />
        <button class="btn" type="submit">Get my quote</button>
        <div id="quote-result"></div>
      </form>
    </div>
  `;
}

function renderCart() {
    setActiveNav("cart");

    return `
        <div class="wrap" id="cart-container">
            <h1>Cart</h1>
            <p>Loading cart...</p>
        </div>
    `;
}

async function updateCartQuantity(productId, quantity) {
    try {
        const response = await fetch("./api/cart.php", {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                product_id: productId,
                quantity: quantity
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            toast(result.message || "Unable to update cart.");
            return;
        }

        await updateCartCount();
        route();

    } catch (error) {
        console.error(error);
        toast("Unable to update cart.");
    }
}

/**** LOAD FUNCTIONS*****/

async function loadCheckout() {
    const container = document.getElementById("checkout-container");

    console.log("Checkout container:", container);

    try {
        const response = await fetch("./api/cart.php");
        const result = await response.json();

        console.log("Cart response:", result);

        if (!response.ok || !result.success) {
            throw new Error("Unable to retrieve cart.");
        }

        const cart = result.cart;

        if (cart.length === 0) {
            container.innerHTML = `
                <p>Your cart is empty.</p>
                <a href="#/shop" class="btn">Continue shopping</a>
            `;
            return;
        }

        const total = cart.reduce(
            (sum, item) => sum + Number(item.price) * Number(item.quantity),
            0
        );

        container.innerHTML = `
            <h2>Order Summary</h2>

            ${cart.map(item => `
                <div class="checkout-item">
                    <span>${item.name} × ${item.quantity}</span>
                    <span>${money(item.price * item.quantity)}</span>
                </div>
            `).join("")}

            <h3>Total: ${money(total)}</h3>

            <form id="checkout-form">
                <label for="shipping-address">Shipping Address</label>
                <textarea
                    id="shipping-address"
                    name="shipping_address"
                    required
                    placeholder="Enter your complete shipping address"
                ></textarea>

                <button type="submit" id="place-order" class="btn">
                    Place Order
                </button>
            </form>
        `;

    } catch (error) {
        console.error(error);
        container.innerHTML = "<p>Unable to load checkout.</p>";
    }
}
async function loadAccount() {
  const container = document.getElementById("account-container");

  try {
      const response = await fetch("./api/get_user.php");
      const result = await response.json();

      // User is not logged in
      if (response.status === 401) {
          container.innerHTML = renderAuthForm();
          return;
      }

      if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to retrieve account.");
      }

      const user = result.user;

      const fullname = [
          user.firstname,
          user.middlename,
          user.lastname
      ].filter(Boolean).join(" ");

      // Display account information
      container.innerHTML = `
          <h1 id="account-heading"></h1>
          <p>Signed in as <b id="account-name"></b></p>
          <p id="account-email"></p>
          <p id="account-phone"></p>
          <p id="account-role"></p>

          <button class="btn" id="logout">
              Log out
          </button>
      `;

      // Populate the account details safely
      document.getElementById("account-heading").textContent =
          user.role === "admin" ? "My Admin Account" : "My Account";

      document.getElementById("account-name").textContent = fullname;
      document.getElementById("account-email").textContent = user.email;
      document.getElementById("account-phone").textContent =
          "Phone: " + (user.phone || "Not provided");

      document.getElementById("account-role").textContent =
          "Account type: " + user.role;

  } catch (error) {
      console.error(error);
      container.textContent = "Unable to retrieve account information.";
  }
}

async function loadCart() {
    const container = document.getElementById("cart-container");

    try {
        const response = await fetch("./api/cart.php");
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error("Failed to retrieve cart.");
        }

        const cart = result.cart;

        // Check if cart is empty
        if (!cart.length) {
            container.innerHTML = `
                <h1>Cart</h1>
                <p class="empty">
                    Your cart is empty.
                    <a href="#/shop" data-link>Continue shopping</a>
                </p>
            `;
            return;
        }

        // Generate cart table rows
        const rows = cart.map((item) => {
            return `
                <tr>
                    <td>${item.name}</td>
                    <td>${money(item.price)}</td>
                    <td>
                        <div class="qty">
                            <button
                                data-qty="${item.id}"
                                data-delta="-1"
                                ${item.quantity <= 1 ? "disabled" : ""}
                            >−</button>

                            <span>${item.quantity}</span>

                            <button
                                data-qty="${item.id}"
                                data-delta="1"
                                ${item.quantity >= item.stock_qty ? "disabled" : ""}
                            >+</button>
                        </div>
                    </td>
                    <td>${money(item.price * item.quantity)}</td>
                    <td>
                        <button class="btn-ghost" data-remove="${item.id}">
                            Remove
                        </button>
                    </td>
                </tr>
            `;
        }).join("");

        // Calculate total
        const total = cart.reduce((sum, item) => {
            return sum + Number(item.price) * Number(item.quantity);
        }, 0);

        // Display cart
        container.innerHTML = `
            <h1>Cart</h1>

            <table class="cart-table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Qty</th>
                        <th>Subtotal</th>
                        <th></th>
                    </tr>
                </thead>

                <tbody>
                    ${rows}
                </tbody>
            </table>

            <div class="totals">
                <p><b>Total: ${money(total)}</b></p>
                <a href="#/checkout" class="btn">Proceed to Checkout</a>
            </div>
        `;

    } catch (error) {
        console.error(error);
        container.textContent = "Unable to retrieve your cart.";
    }
}

async function loadShop(params) {
  const productContainer = document.getElementById("shop-container");
  const filterContainer = document.getElementById("shop-filters");
  const sortSelect = document.getElementById("sort");
  const queryDisplay = document.getElementById("shop-query");

  try {
    const response = await fetch("./api/get_products.php");
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error("Unable to retrieve products.");
    }

    // Keep the retrieved products in memory
    const products = result.products;

    // Get initial filter settings from the URL
    let category = params.get("category") || "All";
    const q = (params.get("q") || "").toLowerCase();
    let sort = params.get("sort") || "menu";

    // Generate category buttons from retrieved products
    const cats = ["All", ...new Set(products.map(p => p.category))];

    filterContainer.innerHTML = cats.map(c => `
      <button
        data-filter="${c}"
        class="${c === category ? "on" : ""}">
        ${c}
      </button>
    `).join("");

    sortSelect.value = sort;

    queryDisplay.textContent = q ? `Showing results for "${q}"` : "";

    // Apply filters and sorting
    function updateProducts() {
      let items = products.filter(p => {
        const catOk = category === "All" || p.category === category;

        const qOk = !q ||
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q);

        return catOk && qOk;
      });

      if (sort === "price") {
        items.sort((a, b) => Number(a.price) - Number(b.price));
      }

      if (sort === "price-desc") {
        items.sort((a, b) => Number(b.price) - Number(a.price));
      }

      if (sort === "latest") {
        items.reverse();
      }

      productContainer.innerHTML = items.map(productCard).join("");
    }

    // Initial product display
    updateProducts();

    // Category button events
    filterContainer.addEventListener("click", e => {
      const button = e.target.closest("[data-filter]");
      if (!button) return;

      category = button.dataset.filter;

      filterContainer.querySelectorAll("[data-filter]").forEach(btn => {
        btn.classList.toggle("on", btn.dataset.filter === category);
      });

      updateProducts();
    });

    // Sorting dropdown event
    sortSelect.addEventListener("change", () => {
      sort = sortSelect.value;
      updateProducts();
    });

  } catch (error) {
    console.error(error);
    productContainer.textContent = "Unable to retrieve products.";
  }
}
async function loadFeaturedProducts(divContainerId, type) {
  const productContainer = document.getElementById(divContainerId);
  
  try {

    let response = null;

    if (type == "best sellers"){
      //have the endpoint query database for products the first 4 products and return it
      response = await fetch("./api/get_products.php?type=featured-best-sellers");
    } else if (type == "gaming laptops"){
      //have the endpoint query database for the first 4 products that are gaming laptops
      response = await fetch("./api/get_products.php?type=featured-gaming-laptops");
    } else { //error handing just in case
        throw new Error("Products type undefined.");
    }

    const result = await response.json();

    //now populate the productcard containers
    productContainer.innerHTML = result.products.map(productCard).join("");

  } catch (error) {
    console.error(error);
    productContainer.textContent = "Unable to retrieve products.";
  }
}

async function loadFaqs() {
    const faqContainer = document.getElementById("faq-list");

    try {
        const response = await fetch("./api/get_faqs.php");

        if (!response.ok) {
            throw new Error("Failed to retrieve FAQs.");
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message);
        }

        faqContainer.innerHTML = result.faqs.map(f => `
            <details>
                <summary>${f.question}</summary>
                <p>${f.answer}</p>
            </details>
        `).join("");

    } catch (error) {
        console.error(error);
        faqContainer.textContent = "Unable to load FAQs.";
    }
}

async function loadProduct(id) {
    const container = document.getElementById("product-container");

    try {
        const response = await fetch(
            `./api/get_products.php?id=${encodeURIComponent(id)}`
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Failed to retrieve product.");
        }

        const p = result.products[0];

        if (!p) {
            container.innerHTML = `
                <p class="empty">Product not found.</p>
            `;
            return;
        }

        container.innerHTML = `
            <div>
                <div class="thumb" style="height:280px;border-radius:16px">
                    <img src="${p.image_path}" alt="${p.name}">
                </div>
            </div>

            <div>
                <span class="badge">${p.category}</span>
                <h1 style="text-align:left;font-size:36px">${p.name}</h1>
                <p>${p.description}</p>
                <p>Grade: ${p.product_condition} · Warranty: ${p.warranty}</p>
                <p class="price" style="font-size:28px">${money(p.price)}</p>

                ${p.stock_qty > 0
                    ? `<button class="btn" data-add="${p.id}">Add to cart</button>`
                    : `<button class="btn-ghost" disabled>Out of stock</button>`
                }
            </div>
        `;

    } catch (error) {
        console.error(error);
        container.textContent = "Unable to retrieve product.";
    }
}

/* RENDER VIEWS */

function renderCheckout() {
    setActiveNav("cart");

    return `
        <div class="wrap">
            <h1>Checkout</h1>

            <div id="checkout-container">
                <p>Loading order summary...</p>
            </div>
        </div>
    `;
}

function renderInventory() {
  /*
  setActiveNav("inventory");
  const user = store.getUser() //get user data
  if (user && user.role == "admin") {

    const rows = store.getInventory().map((item) => { //for every item in PRODUCTS
      //const p = PRODUCTS.find((x) => x.id === item.id);
      return `
        <tr>
          <td>${item.name}</td>
          <td>${money(item.price)}</td>
          <td>
            <div class="qty">
              <button data-qty="${item.id}" data-delta="-1">-</button>
              <span>${item.qty}</span>
              <button data-qty="${item.id}" data-delta="1">+</button>
            </div>
          </td>
        </tr>
      `;
    }).join(""); //append as STRING

    return `
    <div class="wrap">
      <h2 class="section-title" id="quote">Product Inventory</h2>
      <table class="cart-table">
        <thead> <tr> <th>Product</th> <th>Price</th> <th>Qty</th> </tr> </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    `;
  }
  else {
    return `
    <div class="wrap">
      <h1> Access denied </h1>
      <p> You must be an administrator to view this page. </p>
    </div>
    `;   
  }
 */
}


function renderAuthForm() {
    return `
        <div class="tabs">
            <button class="btn" id="tab-login">Login</button>
            <button class="btn-ghost" id="tab-register">Register</button>
        </div>

        <form class="form" id="auth-form">

            <input type="hidden" name="mode" value="login" />

            <div id="register-fields" hidden>

                <label>First Name</label>
                <input name="firstname" type="text" maxlength="50" />

                <label>Middle Name (Optional)</label>
                <input name="middlename" type="text" maxlength="50" />

                <label>Last Name</label>
                <input name="lastname" type="text" maxlength="50" />

                <label>Phone</label>
                <input name="phone" type="tel" maxlength="20" />

            </div>

            <label>Email</label>
            <input name="email" type="email" required maxlength="254" />

            <label>Password</label>
            <input name="password" type="password" required minlength="8" />

            <button class="btn" type="submit" id="auth-submit">
                Login
            </button>

        </form>
    `;
}

function renderAccount() {
    setActiveNav("account");

    return `
        <div class="wrap">
            <div class="auth-card" id="account-container">
                <p>Checking account...</p>
            </div>
        </div>
    `;
}


async function startHero() {
  const slide = document.getElementById("hero-slide");
  const dots = document.getElementById("hero-dots");

  try {
      const response = await fetch("./api/get_slides.php");
      
      if (!response.ok) {
        throw new Error("Failed to retrieve slides.");
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message);
      }
      
      const slides = result.slides;
      if (!slide || slides.length === 0)
      {
        slide.textContent = "No slides available.";
        return;
      } 
      
      let i = 0;
      //this nested function displays the current slide and updates the navigation dots, because apparently that's legal now
      const updateSlide = () => {
        const s = slides[i];

        slide.style.backgroundImage = s.image_path
        ? `url('${s.image_path}')`
        : "none";

        slide.innerHTML = `
          <div class="hero-content"><h2>${s.title}</h2>
            <p>${s.description}</p>
              <a class="cta" href="${s.href}" data-link>
                ${s.call_to_action}
              </a>
          </div>
        `;
        dots.innerHTML = slides.map((_, idx) =>
          `<button class="${idx === i ? "on" : ""}" data-slide="${idx}"></button>`
        ).join("");
      };

      updateSlide();
      
      const timer = setInterval(() => {
        i = (i+1) % slides.length;
        updateSlide();
        }, 4500);
      
      //event listener for dot buttons
      dots.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-slide]");
        if (!btn) return;
        i = Number(btn.dataset.slide);
        updateSlide();
      });
      return () => clearInterval(timer);
  } catch (error) {
    console.error(error);
    slide.textContent = "Unable to load slides."
  }
}

/*****ROUTE*****/

function route() {
  const { path, params } = parseHash();
  const app = document.getElementById("app");
  if (path.startsWith("/product/")){
    const id = path.split("/")[2];
    app.innerHTML = renderProduct();
    loadProduct(id);
  }
  else if (path === "/shop"){
    app.innerHTML = renderShop(params);
    loadShop(params);
  }
  else if (path === "/sell") app.innerHTML = renderSell();
  else if (path === "/cart") {
    app.innerHTML = renderCart();
    loadCart();
  }
  else if (path === "/account"){
    app.innerHTML = renderAccount()
    loadAccount();
  }
  else if (path === "/checkout") {
    app.innerHTML = renderCheckout();
    loadCheckout();
  }
  else if (path === "/inventory") {
    const user = store.getUser();
    if (user && user.role === "admin") {
      app.innerHTML = renderInventory();
    }
    else {
      app.innerHTML = `
      <div class="wrap">
        <h1> Access denied </h1>
        <p> You must be an administrator to view this page. </p>
      </div>
      `;
    }
  }
  else app.innerHTML = renderHome();

  if (path === "/" || path === "") {
    startHero();
    loadFaqs();
    loadFeaturedProducts("best-sellers-container", "best sellers");
    loadFeaturedProducts("gaming-laptops-container", "gaming laptops");
  }
  updateAccountNavLabel();
  updateCartCount();
}

/*****EVENT LISTENERS*****/

document.addEventListener("click", async (e) => {

  // ADD TO CART

  const add = e.target.closest("[data-add]");

  if (add) {
      const productId = add.dataset.add;
      await addToCart(productId);
      return;
  }

  //SHOP FILTER

  const filter = e.target.closest("[data-filter]");
  if (filter){
    location.hash = `#/shop?category=${encodeURIComponent(filter.dataset.filter)}`;
    return;
  }

  // CART QUANTITY
  const qty = e.target.closest("[data-qty]");

  if (qty) {
    const productId = qty.dataset.qty;
    const delta = Number(qty.dataset.delta);

    const cartResponse = await fetch("./api/cart.php");
    const cartResult = await cartResponse.json();

    if (!cartResponse.ok || !cartResult.success) {
        toast("Unable to retrieve cart.");
        return;
    }

    const item = cartResult.cart.find(
        x => Number(x.id) === Number(productId)
    );

    if (!item) return;

    const newQty = Number(item.quantity) + delta;

    if (newQty < 1) return;

    await updateCartQuantity(productId, newQty);
  }

  const remove = e.target.closest("[data-remove]");
    if (remove) {
        try {
            const response = await fetch("./api/cart.php", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    product_id: remove.dataset.remove
                })
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                toast(result.message || "Unable to remove product.");
                return;
            }

            await updateCartCount();
            route();

        } catch (error) {
            console.error(error);
            toast("Unable to remove product.");
        }
    }

  if (e.target.id === "checkout") {
    const user = store.getUser(); //retrieves the current user
    if (!user) { // if there is no user (not logged in), redirected to the account page
      toast("Please log in to checkout");
      location.hash = "#/account";
      return;
    }
    const cart = store.getCart(); //declares cart variable and copies the cart array to store temporarily
    const inventory = store.getInventory(); //declares inventory variable and copies the inventory array to store temporarily

    //validation check if inventory still have stock for selected products AT time of checkout
    for (const p of cart) { //for every entry in the cart array...
      const matchingProduct = inventory.find((i) => i.id === p.id); //retrieve product FROM inventory whose id matches product FROM cart
      if (matchingProduct.qty < p.qty) { //if stock is less than specified amount of product in cart...
        toast(`Not enough stock for ${matchingProduct.name}`);
        return;
      }
    }

    for (const p of cart) { //for every entry in the cart array...
      const matchingProduct = inventory.find((i) => i.id === p.id); //retrieve product FROM inventory whose id matches product FROM cart
      matchingProduct.qty -= p.qty //deduct qty of product FROM cart from qty of product FROM inventory
    }

    user.orders = (user.orders || 0) + 1;
    store.setUser(user); //updates User
    store.setInventory(inventory); //updates the current inventory
    store.setCart([]); //empties the cart

    toast("Order placed. Thank you!");
    location.hash = "#/"; //return to homepage
  }

  if (e.target.id === "menu-toggle") {
    document.querySelector(".main-nav").classList.toggle("open");
  }
});

/***** HANDLES LOGOUT BTN CLICK *****/

document.addEventListener("click", async (e) => {

    const logoutButton = e.target.closest("#logout");

    if (!logoutButton) return;

    try {
        const response = await fetch("./api/logout.php", {
            method: "POST"
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            toast(result.message || "Unable to log out.");
            return;
        }

        toast("You have been logged out.");

        await updateAccountNavLabel();
        // Reload the account page
        route();

    } catch (error) {
        console.error(error);
        toast("Unable to connect to the server.");
    }

});

/***** HANDLES SWITCHING BETWEEN LOGIN AND REGISTER TABS *****/

document.addEventListener("click", (e) => {

    const loginTab = e.target.closest("#tab-login");
    const registerTab = e.target.closest("#tab-register");

    if (!loginTab && !registerTab) return;

    const form = document.getElementById("auth-form");
    const mode = form.querySelector('[name="mode"]');
    const registerFields = document.getElementById("register-fields");
    const submitButton = document.getElementById("auth-submit");

    const loginButton = document.getElementById("tab-login");
    const registerButton = document.getElementById("tab-register");

    if (loginTab) {
        mode.value = "login";
        registerFields.hidden = true;
        submitButton.textContent = "Login";

        loginButton.className = "btn";
        registerButton.className = "btn-ghost";
    }

    if (registerTab) {
        mode.value = "register";
        registerFields.hidden = false;
        submitButton.textContent = "Create Account";

        loginButton.className = "btn-ghost";
        registerButton.className = "btn";
    }

});

/***** LOGIN/REGISTRATION SUBMISSION HANDLER *****/

document.addEventListener("submit", async (e) => {

    if (e.target.id === "auth-form") {
        e.preventDefault();

        const data = new FormData(e.target);
        const mode = data.get("mode");

        // Prepare the data to send
        let payload;

        if (mode === "register") {
            payload = {
                firstname: data.get("firstname"),
                middlename: data.get("middlename"),
                lastname: data.get("lastname"),
                email: data.get("email"),
                phone: data.get("phone"),
                password: data.get("password")
            };
        } else {
            payload = {
                email: data.get("email"),
                password: data.get("password")
            };
        }

        // Choose the PHP endpoint
        const endpoint = mode === "register"
            ? "./api/signup.php"
            : "./api/login.php";

        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                toast(result.message || "Authentication failed.");
                return;
            }

            toast(result.message);

            // Login successful
            if (mode === "login") {
                await updateAccountNavLabel();
                route();
            }

        } catch (error) {
            console.error(error);
            toast("Unable to connect to the server.");
        }
    }

});

document.addEventListener("change", (e) => {
  if (e.target.id === "sort") {
    const { params } = parseHash();
    params.set("sort", e.target.value);
    const category = params.get("category");
    location.hash = `#/shop?${params.toString()}`;
    void category;
  }
});


document.addEventListener("submit", (e) => {
  if (e.target.id === "search-form") {
    e.preventDefault();
    const q = document.getElementById("search-input").value.trim();
    document.getElementById("search-dropdown").hidden = true;
    location.hash = `#/shop?q=${encodeURIComponent(q)}`;
  }
  if (e.target.id === "sell-form") {
    e.preventDefault();
    const data = new FormData(e.target);
    const model = data.get("model");
    let quote = SELL_BASE[model];
    if (data.get("ram") === "16GB") quote += 2500;
    if (data.get("ram") === "32GB") quote += 5000;
    if (data.get("condition") === "Good") quote = Math.round(quote * 0.88);
    if (data.get("condition") === "Fair") quote = Math.round(quote * 0.72);
    document.getElementById("quote-result").innerHTML = `
      <div class="quote-box">
        Estimated offer for ${data.get("name")}
        <strong>${money(quote)}</strong>
        Free pickup in Cebu · Instant cash after verification
      </div>`;
  }

});

/***** PLACE ORDER SUBMISSION HANDLER *****/
document.addEventListener("submit", async (e) => {

    if (e.target.id !== "checkout-form") return;

    e.preventDefault();

    const form = e.target;
    const shippingAddress = form.shipping_address.value.trim();

    if (!shippingAddress) {
        toast("Please enter your shipping address.");
        return;
    }

    const button = form.querySelector("#place-order");

    if (!button) {
        console.error("Place Order button was not found.");
        return;
    }

    button.disabled = true;
    button.textContent = "Processing...";

    try {
        const response = await fetch("./api/checkout.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                shipping_address: shippingAddress
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            toast(result.message || "Unable to place order.");
            return;
        }

        toast(result.message);

        console.log("Order ID:", result.order_id);
        console.log("Total:", result.total_price);

        location.hash = "#/";

        await updateCartCount();

    } catch (error) {
        console.error(error);
        toast("Unable to connect to the server.");

    } finally {
        button.disabled = false;
        button.textContent = "Place Order";
    }

});

/***** SEARCH INPUT HANDLDER *****/
document.getElementById("search-input").addEventListener("input", async (e) => {
    const q = e.target.value.trim();
    const box = document.getElementById("search-dropdown");

    if (!q) {
        box.hidden = true;
        return;
    }

    try {
        const response = await fetch(
            `./api/get_products.php?q=${encodeURIComponent(q)}`
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error("Failed to search products.");
        }

        const hits = result.products;

        box.hidden = !hits.length;

        box.innerHTML = hits.map(p => `
            <div class="search-item" data-goto="${p.id}">
                <span>${p.name}</span>
                <span>${money(p.price)}</span>
            </div>
        `).join("");

    } catch (error) {
        console.error(error);
        box.hidden = true;
    }
});

document.getElementById("search-dropdown").addEventListener("click", (e) => {
    const item = e.target.closest("[data-goto]");

    if (!item) return;

    document.getElementById("search-dropdown").hidden = true;
    location.hash = `#/product/${item.dataset.goto}`;
});

window.addEventListener("hashchange", route);
route();
