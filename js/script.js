// ============================================================
//  Lakme Designers — script.js
//  Phase 2: Cart, Wishlist, Animations, Tabs
// ============================================================

document.addEventListener("DOMContentLoaded", () => {

    // -------------------------------------------------------
    //  1. CART STATE  (persisted in localStorage)
    // -------------------------------------------------------
    let cart = JSON.parse(localStorage.getItem("ld_cart") || "[]");

    function saveCart() {
        localStorage.setItem("ld_cart", JSON.stringify(cart));
    }

    function getCartItem(id) {
        return cart.find(item => item.id === id);
    }

    function addToCart(id, name, price, emoji) {
        const existing = getCartItem(id);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ id, name, price: parseInt(price), emoji, qty: 1 });
        }
        saveCart();
        renderCart();
        openCart();
        showToast(`✦ ${name.split("—")[0].trim()} added to cart`);
    }

    function removeFromCart(id) {
        cart = cart.filter(item => item.id !== id);
        saveCart();
        renderCart();
    }

    function changeQty(id, delta) {
        const item = getCartItem(id);
        if (!item) return;
        item.qty += delta;
        if (item.qty <= 0) {
            removeFromCart(id);
        } else {
            saveCart();
            renderCart();
        }
    }

    function clearCart() {
        cart = [];
        saveCart();
        renderCart();
    }

    function getTotal() {
        return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    }

    function getCount() {
        return cart.reduce((sum, item) => sum + item.qty, 0);
    }

    // -------------------------------------------------------
    //  2. RENDER CART UI
    // -------------------------------------------------------
    const cartItemsEl   = document.getElementById("cart-items");
    const cartFooterEl  = document.getElementById("cart-footer");
    const cartEmptyEl   = document.getElementById("cart-empty");
    const cartSubtotal  = document.getElementById("cart-subtotal");
    const cartCountEl   = document.getElementById("cart-count");
    const cartCountSide = document.getElementById("cart-count-sidebar");

    function formatPrice(p) {
        return "₹" + p.toLocaleString("en-IN");
    }

    function renderCart() {
        // Update badge counts
        const count = getCount();
        if (cartCountEl)   cartCountEl.textContent   = count;
        if (cartCountSide) cartCountSide.textContent  = count;

        // Clear existing items (keep empty state div)
        const existingItems = cartItemsEl.querySelectorAll(".cart-item");
        existingItems.forEach(el => el.remove());

        if (cart.length === 0) {
            cartEmptyEl.style.display  = "flex";
            cartFooterEl.style.display = "none";
        } else {
            cartEmptyEl.style.display  = "none";
            cartFooterEl.style.display = "block";

            cart.forEach(item => {
                const div = document.createElement("div");
                div.className = "cart-item";
                div.dataset.id = item.id;
                div.innerHTML = `
                    <div class="cart-item-emoji">${item.emoji}</div>
                    <div class="cart-item-details">
                        <div class="cart-item-name" title="${item.name}">${item.name}</div>
                        <div class="cart-item-price">${formatPrice(item.price)}</div>
                        <div class="cart-item-controls">
                            <button class="qty-btn qty-minus" data-id="${item.id}" aria-label="Decrease quantity">−</button>
                            <span class="qty-value">${item.qty}</span>
                            <button class="qty-btn qty-plus"  data-id="${item.id}" aria-label="Increase quantity">+</button>
                        </div>
                    </div>
                    <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove item">✕</button>
                `;
                cartItemsEl.appendChild(div);
            });

            cartSubtotal.textContent = formatPrice(getTotal());
        }
    }

    // Delegate cart item interactions
    cartItemsEl.addEventListener("click", e => {
        const id = e.target.dataset.id;
        if (!id) return;
        if (e.target.classList.contains("qty-minus"))       changeQty(id, -1);
        else if (e.target.classList.contains("qty-plus"))   changeQty(id, +1);
        else if (e.target.classList.contains("cart-item-remove")) removeFromCart(id);
    });

    document.getElementById("cart-clear-btn")?.addEventListener("click", () => {
        if (confirm("Clear your entire cart?")) clearCart();
    });

    // -------------------------------------------------------
    //  3. CART SIDEBAR OPEN / CLOSE
    // -------------------------------------------------------
    const sidebar  = document.getElementById("cart-sidebar");
    const overlay  = document.getElementById("cart-overlay");

    function openCart() {
        sidebar?.classList.add("open");
        overlay?.classList.add("active");
        document.body.style.overflow = "hidden";
    }

    function closeCart() {
        sidebar?.classList.remove("open");
        overlay?.classList.remove("active");
        document.body.style.overflow = "";
    }

    document.getElementById("cart-open-btn")?.addEventListener("click", openCart);
    document.getElementById("cart-close-btn")?.addEventListener("click", closeCart);
    overlay?.addEventListener("click", closeCart);

    // -------------------------------------------------------
    //  4. BIND "ADD TO CART" BUTTONS
    // -------------------------------------------------------
    document.querySelectorAll(".product-card").forEach(card => {
        const addBtn = card.querySelector(".product-add");
        if (!addBtn) return;

        addBtn.addEventListener("click", e => {
            e.stopPropagation();
            const { id, name, price, emoji } = card.dataset;
            if (id && name && price) {
                addToCart(id, name, price, emoji || "🛍");
            }
        });

        // Click anywhere on card (except add/wishlist buttons) → Product detail page
        card.style.cursor = "pointer";
        card.addEventListener("click", e => {
            // Don't navigate if clicking interactive elements
            if (e.target.closest(".product-add") || e.target.closest(".product-wishlist")) return;
            const id = card.dataset.id;
            if (id) window.location.href = "product.html?id=" + id;
        });
    });

    // -------------------------------------------------------
    //  5. WISHLIST (persisted in localStorage)
    // -------------------------------------------------------
    let wishlist = JSON.parse(localStorage.getItem("ld_wishlist") || "[]");

    function saveWishlist() {
        localStorage.setItem("ld_wishlist", JSON.stringify(wishlist));
    }

    document.querySelectorAll(".product-card").forEach(card => {
        const heartBtn = card.querySelector(".product-wishlist");
        if (!heartBtn) return;

        const id = card.dataset.id;

        // Restore persisted wishlist state
        if (id && wishlist.includes(id)) {
            heartBtn.textContent = "♥";
            heartBtn.classList.add("wishlisted");
        }

        heartBtn.addEventListener("click", e => {
            e.stopPropagation();
            const isWished = heartBtn.classList.toggle("wishlisted");
            heartBtn.textContent = isWished ? "♥" : "♡";

            if (id) {
                if (isWished) {
                    if (!wishlist.includes(id)) wishlist.push(id);
                    showToast("♥ Added to wishlist");
                } else {
                    wishlist = wishlist.filter(w => w !== id);
                    showToast("♡ Removed from wishlist");
                }
                saveWishlist();
            }
        });
    });

    // -------------------------------------------------------
    //  6. TOAST NOTIFICATION
    // -------------------------------------------------------
    const toastEl = document.getElementById("toast");
    let toastTimer = null;

    function showToast(msg) {
        if (!toastEl) return;
        toastEl.textContent = msg;
        toastEl.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2800);
    }

    // -------------------------------------------------------
    //  7. CATEGORY FILTER TABS v2 — with Sort & Dynamic Counts
    // -------------------------------------------------------
    const filterTabs     = document.querySelectorAll(".filter-tab");
    const catalogueGrid  = document.getElementById("catalogue-grid");
    const filterEmpty    = document.getElementById("filter-empty");
    const catalogueCount = document.getElementById("catalogue-count");
    const sortSelect     = document.getElementById("sort-select");

    let currentFilter = "all";   // track active filter for re-sort

    // ── Dynamic badge count computation ──────────────────────
    function computeCounts() {
        if (!catalogueGrid) return;
        const cards = Array.from(catalogueGrid.querySelectorAll(".product-card"));
        const counts = { all: cards.length, anarkali: 0, lehanga: 0, drapewear: 0, new: 0, sale: 0 };
        cards.forEach(c => {
            const cat  = c.dataset.category || "";
            const isNew  = c.dataset.new  === "true";
            const isSale = c.dataset.sale === "true";
            if (cat)    counts[cat] = (counts[cat] || 0) + 1;
            if (isNew)  counts.new++;
            if (isSale) counts.sale++;
        });
        Object.entries(counts).forEach(([key, n]) => {
            const el = document.getElementById("fc-" + key);
            if (el) el.textContent = n;
        });
    }

    // ── Sort cards inside the grid ────────────────────────────
    function sortCards(criteria) {
        if (!catalogueGrid) return;
        const cards = Array.from(catalogueGrid.querySelectorAll(".product-card"));

        cards.sort((a, b) => {
            if (criteria === "price-asc")  return parseInt(a.dataset.price) - parseInt(b.dataset.price);
            if (criteria === "price-desc") return parseInt(b.dataset.price) - parseInt(a.dataset.price);
            if (criteria === "name-asc")   return (a.dataset.name || "").localeCompare(b.dataset.name || "");
            return 0; // "default" / featured — keep original DOM order (reset)
        });

        if (criteria === "default") {
            // Restore original order by data-id (predefined order)
            const origOrder = ["dd692","dd940","dd937","dd555","dd939","dd831","dd803","dd938"];
            cards.sort((a,b) => origOrder.indexOf(a.dataset.id) - origOrder.indexOf(b.dataset.id));
        }

        // Re-append in new order with pop animation
        cards.forEach((c, i) => {
            c.classList.remove("sort-pop");
            void c.offsetWidth; // reflow trick
            c.classList.add("sort-pop");
            c.style.animationDelay = i * 0.04 + "s";
            catalogueGrid.appendChild(c);
        });
    }

    // ── Apply filter ─────────────────────────────────────────
    function applyFilter(filter) {
        if (!catalogueGrid) return;
        currentFilter = filter;

        const allCards = catalogueGrid.querySelectorAll(".product-card");
        let visibleCount = 0;
        let delay = 0;

        allCards.forEach(card => {
            const cat    = card.dataset.category || "";
            const isNew  = card.dataset.new  === "true";
            const isSale = card.dataset.sale === "true";

            const show = filter === "all"
                || (filter === "new"  && isNew)
                || (filter === "sale" && isSale)
                || cat === filter;

            if (show) {
                card.classList.remove("filter-hidden");
                card.classList.add("filter-visible");
                card.style.animationDelay = delay * 0.06 + "s";
                delay++;
                visibleCount++;
            } else {
                card.classList.add("filter-hidden");
                card.classList.remove("filter-visible");
                card.style.animationDelay = "";
            }
        });

        if (catalogueCount) {
            catalogueCount.textContent = visibleCount + " piece" + (visibleCount !== 1 ? "s" : "");
        }
        if (filterEmpty) {
            filterEmpty.style.display = visibleCount === 0 ? "block" : "none";
        }
    }

    // ── Tab click ─────────────────────────────────────────────
    filterTabs.forEach(tab => {
        tab.addEventListener("click", function() {
            filterTabs.forEach(t => { t.classList.remove("active"); t.setAttribute("aria-selected","false"); });
            this.classList.add("active");
            this.setAttribute("aria-selected","true");
            applyFilter(this.dataset.filter);
        });
    });

    // ── Sort dropdown change ──────────────────────────────────
    sortSelect?.addEventListener("change", function() {
        sortCards(this.value);
        applyFilter(currentFilter); // re-apply filter after sort
    });

    // ── Reset button ──────────────────────────────────────────
    document.getElementById("filter-reset-btn")?.addEventListener("click", () => {
        filterTabs.forEach(t => { t.classList.remove("active"); t.setAttribute("aria-selected","false"); });
        const allTab = document.querySelector('[data-filter="all"]');
        if (allTab) { allTab.classList.add("active"); allTab.setAttribute("aria-selected","true"); }
        if (sortSelect) sortSelect.value = "default";
        sortCards("default");
        applyFilter("all");
    });

    // ── Nav link shortcuts ────────────────────────────────────
    document.querySelectorAll(".nav-links a").forEach(link => {
        link.addEventListener("click", function(e) {
            const text = this.textContent.trim().toLowerCase();
            const categoryMap = {
                "anarkali":    "anarkali",
                "lehengas":    "lehanga",
                "half sarees": "drapewear",
                "kurtis":      "drapewear",
                "sale":        "sale"
            };
            const mapped = categoryMap[text];
            if (mapped) {
                e.preventDefault();
                closeMobileNav();
                const catalogue = document.getElementById("catalogue");
                if (catalogue) catalogue.scrollIntoView({ behavior: "smooth" });
                const matchedTab = document.querySelector(`.filter-tab[data-filter="${mapped}"]`);
                if (matchedTab) {
                    filterTabs.forEach(t => { t.classList.remove("active"); t.setAttribute("aria-selected","false"); });
                    matchedTab.classList.add("active");
                    matchedTab.setAttribute("aria-selected","true");
                    applyFilter(mapped);
                }
            }
        });
    });

    // ── Init: compute badge counts ────────────────────────────
    computeCounts();

    // -------------------------------------------------------
    //  8. SCROLL ANIMATIONS (stagger product cards)
    // -------------------------------------------------------
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                entry.target.style.animation = `heroFadeIn 0.6s ease ${i * 0.08}s both`;
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll(".product-card").forEach(card => observer.observe(card));

    // -------------------------------------------------------
    //  9. HAMBURGER MOBILE MENU
    // -------------------------------------------------------
    const hamburgerBtn    = document.getElementById("hamburger-btn");
    const navLinks        = document.getElementById("nav-links");
    const mobileOverlay   = document.getElementById("mobile-nav-overlay");

    function openMobileNav() {
        hamburgerBtn?.classList.add("open");
        navLinks?.classList.add("open");
        mobileOverlay?.classList.add("active");
        document.body.style.overflow = "hidden";
        hamburgerBtn?.setAttribute("aria-expanded", "true");
    }

    function closeMobileNav() {
        hamburgerBtn?.classList.remove("open");
        navLinks?.classList.remove("open");
        mobileOverlay?.classList.remove("active");
        document.body.style.overflow = "";
        hamburgerBtn?.setAttribute("aria-expanded", "false");
    }

    hamburgerBtn?.addEventListener("click", () => {
        const isOpen = navLinks?.classList.contains("open");
        isOpen ? closeMobileNav() : openMobileNav();
    });

    // Close when overlay (backdrop) is clicked
    mobileOverlay?.addEventListener("click", closeMobileNav);

    // Close when a nav link is clicked
    document.querySelectorAll(".nav-close-on-click").forEach(link => {
        link.addEventListener("click", closeMobileNav);
    });

    // Close on Escape
    document.addEventListener("keydown", e => {
        if (e.key === "Escape") { closeMobileNav(); closeCart(); closeSearch(); }
    });

    // -------------------------------------------------------
    //  10. SEARCH OVERLAY
    // -------------------------------------------------------

    // All products – sourced from product cards in the DOM
    const SEARCH_DATA = [
        { id: "dd692", name: "DD692 — Manisha Premium Slit Anarkali with Skirt",       category: "Anarkali",   price: 5850,  originalPrice: 7500, discount: 22, emoji: "🪷", tags: "manisha anarkali slit georgette festive sale" },
        { id: "dd831", name: "DD831 — Pradhanya Premium Designer Drapewear",           category: "Drapewear",  price: 8000,  originalPrice: null, discount: null, emoji: "🌸", tags: "pradhanya drape crepe wedding zardozi" },
        { id: "dd803", name: "DD803 — Tanaira Premium Designer Drape Wear",            category: "Drapewear",  price: 9650,  originalPrice: 11000, discount: 12, emoji: "🌺", tags: "tanaira drape silk georgette mirror sale" },
        { id: "dd555", name: "DD555 — Aashmika Violet Designer Lehanga",               category: "Lehanga",    price: 5500,  originalPrice: null, discount: null, emoji: "💜", tags: "aashmika violet lehanga net sequin bridesmaid" },
        { id: "dd940", name: "DD940 — Hridaya Premium Designer Anarkali",              category: "Anarkali",   price: 7850,  originalPrice: null, discount: null, emoji: "🌷", tags: "hridaya anarkali chiffon resham pearl wedding new" },
        { id: "dd939", name: "DD939 — Srishti Premium Tissue Lehanga",                 category: "Lehanga",    price: 8500,  originalPrice: null, discount: null, emoji: "🎀", tags: "srishti tissue lehanga zari bridal reception new" },
        { id: "dd938", name: "DD938 — Shivanya Premium Designer Drapewear",            category: "Drapewear",  price: 7550,  originalPrice: null, discount: null, emoji: "🌊", tags: "shivanya drape lycra digital print party new" },
        { id: "dd937", name: "DD937 — Priya Series Premium Organza Butti 3-in-1",     category: "Anarkali",   price: 7850,  originalPrice: null, discount: null, emoji: "🪬", tags: "priya organza butti sequin festive engagement new" },
    ];

    const searchOverlay  = document.getElementById("search-overlay");
    const searchInput    = document.getElementById("search-input");
    const searchClear    = document.getElementById("search-clear");
    const searchDefault  = document.getElementById("search-default");
    const searchResults  = document.getElementById("search-results");
    const searchResultsGrid = document.getElementById("search-results-grid");
    const searchResultsMeta = document.getElementById("search-results-meta");
    const searchNoResults   = document.getElementById("search-no-results");
    const searchNoQuery     = document.getElementById("search-no-query");

    function openSearch() {
        searchOverlay?.classList.add("open");
        document.body.style.overflow = "hidden";
        setTimeout(() => searchInput?.focus(), 150);
    }

    function closeSearch() {
        searchOverlay?.classList.remove("open");
        document.body.style.overflow = "";
    }

    // Open triggers
    document.getElementById("search-btn")?.addEventListener("click", e => {
        e.preventDefault();
        closeMobileNav();
        openSearch();
    });
    document.getElementById("search-close-btn")?.addEventListener("click", closeSearch);
    document.getElementById("search-backdrop")?.addEventListener("click", closeSearch);

    // Highlight matched text
    function highlight(text, query) {
        if (!query.trim()) return text;
        const esc = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return text.replace(new RegExp(`(${esc})`, "gi"), "<mark>$1</mark>");
    }

    function formatPrice(p) { return "\u20B9" + p.toLocaleString("en-IN"); }

    // Render search results
    function renderSearchResults(query) {
        const q = query.trim().toLowerCase();

        if (!q) {
            searchDefault.style.display  = "block";
            searchResults.style.display  = "none";
            searchNoResults.style.display = "none";
            searchClear.classList.remove("visible");
            return;
        }

        searchClear.classList.add("visible");
        searchDefault.style.display  = "none";

        const hits = SEARCH_DATA.filter(p =>
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.tags.toLowerCase().includes(q)
        );

        if (hits.length === 0) {
            searchResults.style.display   = "none";
            searchNoResults.style.display = "block";
            searchNoQuery.textContent = query;
            return;
        }

        searchNoResults.style.display = "none";
        searchResults.style.display   = "block";
        searchResultsMeta.innerHTML = `<strong>${hits.length}</strong> result${hits.length !== 1 ? "s" : ""} for "${query}"`;
        searchResultsGrid.innerHTML = "";

        hits.forEach(p => {
            const a = document.createElement("a");
            a.href = "product.html?id=" + p.id;
            a.className = "search-result-card";
            a.innerHTML = `
                <div class="search-result-img">
                    ${p.emoji}
                    ${p.discount ? `<div class="search-result-badge">${p.discount}% OFF</div>` : ""}
                </div>
                <div class="search-result-info">
                    <div class="search-result-category">${p.category}</div>
                    <div class="search-result-name">${highlight(p.name, query)}</div>
                    <div class="search-result-price">${formatPrice(p.price)}</div>
                </div>
            `;
            searchResultsGrid.appendChild(a);
        });
    }

    // Debounced live search
    let searchDebounce;
    searchInput?.addEventListener("input", () => {
        clearTimeout(searchDebounce);
        searchDebounce = setTimeout(() => renderSearchResults(searchInput.value), 220);
    });

    // Clear button
    searchClear?.addEventListener("click", () => {
        searchInput.value = "";
        renderSearchResults("");
        searchInput.focus();
    });

    // Quick filter chips
    document.querySelectorAll(".search-quick-btn").forEach(btn => {
        btn.addEventListener("click", function() {
            document.querySelectorAll(".search-quick-btn").forEach(b => b.classList.remove("active"));
            this.classList.add("active");
            searchInput.value = this.dataset.q;
            renderSearchResults(this.dataset.q);
        });
    });

    // Trending tags
    document.querySelectorAll(".search-tag").forEach(tag => {
        tag.addEventListener("click", function() {
            searchInput.value = this.dataset.q;
            renderSearchResults(this.dataset.q);
        });
    });

    // -------------------------------------------------------
    //  11. INITIAL RENDER (restore cart from localStorage)
    // -------------------------------------------------------
    renderCart();

    console.log("✦ Lakme Designers — script.js loaded");
});
