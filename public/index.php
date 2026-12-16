<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Nexcart - Sell & Buy Used Laptops in Cebu | Instant Cash & Warranty</title>
  <link rel="stylesheet" href="css/style.css" />
</head>

<body>


  <!-- HEADER !-->
  <header class="site-header">
    <div class="header-inner">
      <a href="#/" class="logo" data-link>NEXCART</a>
      <form class="search-form" id="search-form">
        <input type="search" id="search-input" placeholder="Search for products..." aria-label="Products search" autocomplete="off" />
        <button type="submit" aria-label="Search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        </button>
        <div class="search-dropdown" id="search-dropdown" hidden></div>
      </form>

        <?php
          
        ?>
        <!-- NAV !-->
      <nav class="main-nav">
        <a href="#/" data-link data-nav="home">Home</a>
        <a href="#/shop" data-link data-nav="shop">Shop</a>
        <a href="#/sell" data-link data-nav="sell">Sell laptop</a>
        <a href="#/cart" data-link data-nav="cart">Cart <span class="cart-count" id="cart-count">0</span></a>
        <a href="#/admin" data-link data-nav="admin" hidden> Admin Dashboard</a>
        <a href="#/account" data-link data-nav="account">My account</a>
      </nav>
      <button class="menu-toggle" id="menu-toggle" aria-label="Open menu">☰</button>
    </div>
  </header>

  <main id="app"></main>

  <!-- FOOTER !-->
  <footer class="site-footer">
    <div class="footer-grid">
      <div>
        <h2>NEXCART</h2>
        <p>Smart way to buy, sell & recycle devices.</p>
      </div>
      <div>
        <h4>Services</h4>
        <a href="#/sell" data-link>Sell Laptop</a>
        <a href="#/shop" data-link>Buy Laptop</a>
        <a href="#/sell" data-link>Sell MacBook</a>
        <a href="#/shop?category=Macbooks" data-link>Buy MacBook</a>
      </div>
      <div>
        <h4>Company</h4>
        <a href="#/" data-link>Home</a>
        <a href="#/account" data-link>My Account</a>
        <a href="#/cart" data-link>Cart</a>
      </div>
      <div>
        <h4>Help & Support</h4> <!-- placeholder links -->
        <a href="#/shop" data-link>Warranty Policy</a>
        <a href="#/shop" data-link>Refund & Return Policy</a>
      </div>
    </div>
    <p class="copyright">© 2026 Nexcart. Buy & sell refurbished laptops in Cebu.</p>
  </footer>

  <script src="js/data.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
