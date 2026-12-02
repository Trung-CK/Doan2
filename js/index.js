
 // ================= NORMALIZE DATA =================
 function normalizeProducts(data) {
    if (Array.isArray(data)) return data;

    if (data && typeof data === "object") {
        return Object.values(data);
    }

    return [];
}

// ================= ESCAPE HTML =================
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}

// ================= LẤY ẢNH SẢN PHẨM =================
function getProductImage(product) {
    let image = product.images?.[0] || product.image || "";

    if (!image) {
        return "./assets/no-image.png";
    }

    image = String(image).trim();

    if (image.startsWith("assets/")) {
        image = "./" + image;
    }

    if (image.startsWith("assets./")) {
        image = image.replace("assets./", "./assets/");
    }

    return image;
}

// ================= ĐỊNH DẠNG GIÁ =================
function formatPrice(price) {
    const number = Number(price) || 0;
    return number.toLocaleString("vi-VN") + "đ";
}

// ================= TÍNH SỐ LƯỢNG ĐÃ BÁN =================
function getSoldCount(product) {
    let orders = [];

    try {
        orders = JSON.parse(
            localStorage.getItem("trungBearOrders") || "[]"
        );
    } catch (error) {
        console.error("Lỗi đọc đơn hàng:", error);
        return 0;
    }

    if (!Array.isArray(orders)) return 0;

    let totalSold = 0;

    const productId = product.id ?? product.maSP ?? "";
    const productName = String(
        product.name ?? product.tenSP ?? product.ten ?? ""
    ).trim().toLowerCase();

    orders.forEach(order => {
        const status = order.status
            ?? order.orderStatus
            ?? order.trangThai
            ?? order.TrangThai
            ?? "";

        if (String(status).trim().toLowerCase() !== "hoàn thành") {
            return;
        }

        const items = Array.isArray(order.items)
            ? order.items
            : Array.isArray(order.products)
                ? order.products
                : Array.isArray(order.orderItems)
                    ? order.orderItems
                    : Array.isArray(order.chiTiet)
                        ? order.chiTiet
                        : Array.isArray(order.details)
                            ? order.details
                            : [order];

        items.forEach(item => {
            if (!item) return;

            const itemId = item.productId
                ?? item.idProduct
                ?? item.id
                ?? item.maSP
                ?? item.MaSP
                ?? item.product?.id
                ?? null;

            const itemName = String(
                item.name
                ?? item.productName
                ?? item.tenSP
                ?? item.TenSP
                ?? item.title
                ?? item.product?.name
                ?? ""
            ).trim().toLowerCase();

            const quantity = Number(
                item.quantity
                ?? item.qty
                ?? item.soLuong
                ?? item.SoLuong
                ?? 0
            );

            const sameId = itemId != null
                && String(itemId) === String(productId);

            const sameName = itemId == null
                && itemName === productName;

            if (sameId || sameName) {
                totalSold += quantity;
            }
        });
    });

    return totalSold;
}

// ================= TẠO THẺ SẢN PHẨM =================
function createProductCard(product) {
    const image = getProductImage(product);
    const name = escapeHTML(product.name || "Sản phẩm");
    const category = escapeHTML(product.category || "");
    const price = formatPrice(product.price);

    const oldPrice = product.oldPrice
        ? formatPrice(product.oldPrice)
        : "";

    const soldCount = getSoldCount(product);

    return `
        <a href="./chitietsanpham.html?id=${encodeURIComponent(product.id)}"
           class="group block bg-white rounded-2xl overflow-hidden
                  shadow-sm hover:shadow-xl transition duration-300
                  border border-pink-100">

            <div class="relative overflow-hidden bg-pink-50">

                <img src="${escapeHTML(image)}"
                     alt="${name}"
                     class="w-full h-[250px] object-cover
                            group-hover:scale-105 transition duration-500"
                     loading="lazy"
                     onerror="this.onerror=null;this.src='./assets/no-image.png';">

            </div>

            <div class="p-4">

                <p class="text-xs text-pink-400 mb-2">
                    ${category}
                </p>

                <h3 class="text-gray-800 font-semibold text-base
                           line-clamp-2 min-h-[48px]
                           group-hover:text-pink-500 transition">
                    ${name}
                </h3>

                <div class="mt-3 flex flex-wrap items-center gap-2">

                    <span class="text-pink-600 font-bold text-lg">
                        ${escapeHTML(price)}
                    </span>

                    ${
                        oldPrice
                        ? `<span class="text-gray-400 text-sm line-through">
                                ${escapeHTML(oldPrice)}
                           </span>`
                        : ""
                    }

                </div>

                <div class="flex items-center gap-1 mt-2 text-sm text-gray-500">
                    <i class="fa-solid fa-cart-shopping text-[#e98a9e]"></i>
                    <span>Đã bán ${soldCount}</span>
                </div>

            </div>

        </a>
    `;
}

// ================= LẤY DỮ LIỆU =================
function getProductList() {
    return normalizeProducts(getStoreProducts());
}

// ================= HIỂN THỊ SẢN PHẨM =================
function renderProductSection(containerId, products) {
    const container = document.getElementById(containerId);

    if (!container) return;

    if (!products.length) {
        container.innerHTML = `
            <p class="col-span-full text-center text-gray-500 py-10">
                Chưa có sản phẩm trong danh mục này.
            </p>
        `;
        return;
    }

    container.innerHTML = products
        .slice(0, 4)
        .map(createProductCard)
        .join("");
}

// ================= HIỂN THỊ TẤT CẢ DANH MỤC =================
function renderProducts() {
    const productList = getProductList();

    // BÁN CHẠY
    const bestSellerList = productList.filter(product =>
        product.bestSeller === true
    );

    renderProductSection(
        "bestSellerProducts",
        bestSellerList
    );

    // GẤU TEDDY
    const teddyList = productList.filter(product => {
        const category = String(product.category || "")
            .trim()
            .toLowerCase();

        return category === "gấu teddy";
    });

    renderProductSection(
        "teddyProducts",
        teddyList
    );

    // GẤU HOẠT HÌNH
    const cartoonList = productList.filter(product => {
        const category = String(product.category || "")
            .trim()
            .toLowerCase();

        return category === "hoạt hình"
            || category === "gấu hoạt hình";
    });

    renderProductSection(
        "cartoonProducts",
        cartoonList
    );

    // THÚ BÔNG
    const plushList = productList.filter(product => {
        const category = String(product.category || "")
            .trim()
            .toLowerCase();

        return category === "gấu bông"
            || category === "thú bông";
    });

    renderProductSection(
        "plushProducts",
        plushList
    );

    // GỐI BÔNG
    const pillowList = productList.filter(product => {
        const category = String(product.category || "")
            .trim()
            .toLowerCase();

        return category === "gối bông";
    });

    renderProductSection(
        "pillowProducts",
        pillowList
    );

    // PHỤ KIỆN
    const accessoryList = productList.filter(product => {
        const category = String(product.category || "")
            .trim()
            .toLowerCase();

        return category === "phụ kiện";
    });

    renderProductSection(
        "accessoryProducts",
        accessoryList
    );
}

// ================= TÌM KIẾM SẢN PHẨM =================
function searchProducts() {
    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");

    if (!searchForm || !searchInput) return;

    if (searchForm.dataset.searchBound === "true") return;

    searchForm.dataset.searchBound = "true";

    searchForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const keyword = searchInput.value.trim().toLowerCase();
        const productList = getProductList();

        if (!keyword) {
            renderProducts();
            return;
        }

        const result = productList.filter(product => {
            const name = String(product.name || "").toLowerCase();
            const category = String(product.category || "").toLowerCase();
            const brand = String(product.brand || "").toLowerCase();

            return name.includes(keyword)
                || category.includes(keyword)
                || brand.includes(keyword);
        });

        // HIỂN THỊ KẾT QUẢ TẠI MỤC BÁN CHẠY
        renderProductSection(
            "bestSellerProducts",
            result
        );

        // XÓA SẢN PHẨM Ở CÁC MỤC CÒN LẠI
        const otherContainers = [
            "teddyProducts",
            "cartoonProducts",
            "plushProducts",
            "pillowProducts",
            "accessoryProducts"
        ];

        otherContainers.forEach(id => {
            const container = document.getElementById(id);

            if (container) {
                container.innerHTML = "";
            }
        });

        // CUỘN TỚI KẾT QUẢ
        document.getElementById("san-pham")
            ?.scrollIntoView({
                behavior: "smooth"
            });
    });
}

// ================= CẬP NHẬT SỐ LƯỢNG GIỎ HÀNG =================
function updateCartBadge() {
    const badge = document.getElementById("cartBadge");

    if (!badge) return;

    let cart = [];

    try {
        cart = JSON.parse(
            localStorage.getItem("trungBearCart") || "[]"
        );
    } catch (error) {
        console.error("Lỗi đọc giỏ hàng:", error);
        cart = [];
    }

    if (!Array.isArray(cart)) {
        cart = [];
    }

    const total = cart.reduce((sum, item) => {
        return sum + Number(item.quantity || 0);
    }, 0);

    badge.textContent = total;

    if (total > 0) {
        badge.classList.remove("hidden");
    } else {
        badge.classList.add("hidden");
    }
}

// ================= LOAD HEADER & FOOTER =================
async function loadSharedLayout() {

    // LOAD HEADER
    try {
        const response = await fetch("./header.html");

        if (!response.ok) {
            throw new Error("Không tải được header.html");
        }

        const data = await response.text();

        const headerContainer = document.getElementById("shared-header");

        if (headerContainer) {
            headerContainer.innerHTML = data;

            // CẬP NHẬT GIỎ HÀNG SAU KHI HEADER ĐƯỢC CHÈN
            updateCartBadge();
        }

    } catch (error) {
        console.error("Lỗi tải Header:", error);
    }

    // LOAD FOOTER
    try {
        const response = await fetch("./footer.html");

        if (!response.ok) {
            throw new Error("Không tải được footer.html");
        }

        const data = await response.text();

        const footerContainer = document.getElementById("shared-footer");

        if (footerContainer) {
            footerContainer.innerHTML = data;
        }

    } catch (error) {
        console.error("Lỗi tải Footer:", error);
    }

    // TÌM KIẾM SAU KHI HEADER ĐÃ TẢI
    searchProducts();
}

//LẮNG NGHE GIỎ HÀNG

// Khi LocalStorage thay đổi ở tab khác
window.addEventListener("storage", function(e) {
    if (e.key === "trungBearCart") {
        updateCartBadge();
    }
});

// Khi giỏ hàng thay đổi trong cùng tab
window.addEventListener("cartUpdated", function() {
    updateCartBadge();
});

//  KHỞI ĐỘNG
document.addEventListener("DOMContentLoaded", function() {
    renderProducts();
    loadSharedLayout();
});
