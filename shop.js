// shop.js
document.addEventListener("DOMContentLoaded", () => {
  // Simple cart (in-memory)
  const cart = {};
  const cartCount = document.getElementById("cartCount");
  const cartModal = document.getElementById("cartModal");
  const cartList = document.getElementById("cartList");
  const cartSubtotal = document.getElementById("cartSubtotal");
  const cartBtn = document.getElementById("cartBtn");
  const modalClose = document.querySelector(".modal-close");

  function updateCartUI() {
    const ids = Object.keys(cart);
    const total = ids.reduce(
      (sum, id) => sum + cart[id].price * cart[id].qty,
      0
    );
    cartCount.textContent = ids.length;
    cartSubtotal.textContent = `$${total.toFixed(2)}`;
    cartList.innerHTML = "";
    if (ids.length === 0) {
      const li = document.createElement("li");
      li.textContent = "Your cart is empty.";
      li.style.padding = "1rem";
      cartList.appendChild(li);
      return;
    }
    ids.forEach((id) => {
      const item = cart[id];
      const li = document.createElement("li");
      li.className = "cart-item";
      li.style.display = "flex";
      li.style.justifyContent = "space-between";
      li.style.padding = ".7rem 0";
      li.innerHTML = `<div><strong>${item.title
        }</strong><div class="small" style="color:var(--muted)">${item.seller
        }</div></div>
                      <div style="display:flex;gap:.6rem;align-items:center">
                        <div style="min-width:56px;text-align:right">$${(
          item.price * item.qty
        ).toFixed(
          2
        )} <span style="display:block;color:var(--muted);font-size:.85rem">(${item.qty
        })</span></div>
                        <button class="btn small remove" data-id="${id}">Remove</button>
                      </div>`;
      cartList.appendChild(li);
    });
  }

  function addToCart(meta) {
    if (!meta.id) return;
    if (!cart[meta.id]) cart[meta.id] = { ...meta, qty: 0 };
    cart[meta.id].qty += 1;
    updateCartUI();
    // quick highlight animation on cart
    cartBtn.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.08)" },
        { transform: "scale(1)" },
      ],
      { duration: 300 }
    );
  }

  // Demo product metadata keyed to buttons
  const productMeta = {
    "p-102": {
      id: "p-102",
      title: "Premium Headphones",
      price: 129.0,
      seller: "SoundLab",
    },
    "p-201": {
      id: "p-201",
      title: "Smart Watch Series X",
      price: 199.0,
      seller: "TimeCo",
    },
    "p-202": {
      id: "p-202",
      title: "Classic Leather Jacket",
      price: 259.0,
      seller: "UrbanWear",
    },
    "p-203": {
      id: "p-203",
      title: "Barista Espresso 3000",
      price: 499.0,
      seller: "KitchenLab",
    },
    "p-204": {
      id: "p-204",
      title: "Trailblazer Mountain Bike",
      price: 799.0,
      seller: "RideNow",
    },
  };

  // Attach add-to-cart clicks
  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = btn.dataset.id;
      const meta = productMeta[id] || {
        id,
        title:
          btn.closest(".product-card")?.querySelector(".title")?.textContent ||
          "Item",
        price: 49.99,
        seller: "Heabhol",
      };
      addToCart(meta);
    });
  });

  // Delegated remove buttons
  cartList.addEventListener("click", (e) => {
    if (e.target.matches(".remove")) {
      const id = e.target.dataset.id;
      delete cart[id];
      updateCartUI();
    }
  });

  // Cart open/close
  cartBtn.addEventListener("click", () => {
    cartModal.setAttribute("aria-hidden", "false");
    updateCartUI();
    // lock scroll
    document.body.style.overflow = "hidden";
  });
  modalClose.addEventListener("click", closeCart);
  cartModal.addEventListener("click", (e) => {
    if (e.target === cartModal) closeCart();
  });
  function closeCart() {
    cartModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  // Promo swipe behaviour
  const track = document.getElementById("promoTrack");
  const prevBtn = document.querySelector(".swipe-btn.prev");
  const nextBtn = document.querySelector(".swipe-btn.next");
  let promoIndex = 0;

  function showPromo(index) {
    const items = track.querySelectorAll(".promo-item");
    if (items.length === 0) return;
    promoIndex = (index + items.length) % items.length;
    const target = items[promoIndex];
    target.scrollIntoView({ behavior: "smooth", inline: "center" });
    // subtle animation
    target.classList.remove("animate__pulse");
    void target.offsetWidth;
    target.classList.add("animate__animated", "animate__pulse");
    setTimeout(() => target.classList.remove("animate__pulse"), 800);
  }
  prevBtn.addEventListener("click", () => showPromo(promoIndex - 1));
  nextBtn.addEventListener("click", () => showPromo(promoIndex + 1));
  // Keyboard nav for swipe track
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") showPromo(promoIndex + 1);
    if (e.key === "ArrowLeft") showPromo(promoIndex - 1);
  });

  // Quick view placeholder
  document.querySelectorAll(".quick-view").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const card = btn.closest(".product-card");
      const title = card.querySelector(".title")?.textContent || "Product";
      window.alert(
        `Quick view — ${title}\n\nThis demo quick view can be extended to show full product details, media carousel and seller info.`
      );
    });
  });

  // Basic newsletter form handler
  document.getElementById("newsletterForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = e.target.querySelector('input[type="email"]').value;
    if (!email) return;
    alert(`Thanks — ${email} is subscribed to Heabhol updates!`);
    e.target.reset();
  });

  // Search demo
  document.getElementById("searchForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = document.getElementById("searchInput").value.trim();
    if (!q) return;
    alert(
      `Searching Heabhol for: "${q}"\n\nThis demo shows search UI. Integrate with backend search API to power real results.`
    );
  });

  // Optional: simple persistence to localStorage for cart (lightweight)
  function saveCart() {
    localStorage.setItem("heabhol_cart_v1", JSON.stringify(cart));
  }
  function loadCart() {
    try {
      const data = JSON.parse(localStorage.getItem("heabhol_cart_v1"));
      if (data && typeof data === "object") {
        for (const k in data) cart[k] = data[k];
      }
    } catch (e) { }
  }
  window.addEventListener("beforeunload", saveCart);
  loadCart();
  updateCartUI();

  // Accessibility: close modal on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && cartModal.getAttribute("aria-hidden") === "false")
      closeCart();
  });

  // Small progressive enhancement: lazy load images (native)
  document.querySelectorAll("img").forEach((img) => {
    if (!img.hasAttribute("loading")) img.setAttribute("loading", "lazy");
  });
});
