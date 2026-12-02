
/* =========================================
    TRUNG BEAR - TRANG DANH MUC
========================================= */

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

// ================= FORMAT GIA =================
function formatPrice(price) {
    return Number(price || 0).toLocaleString("vi-VN") + "đ";
}

// ================= LAY ANH =================
function getCategoryImage(product) {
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

// ================= LAY SAN PHAM =================
function getCategoryProductList() {
    const data = getStoreProducts();

    if (Array.isArray(data)) {
        return data;
    }

    if (data && typeof data === "object") {
        return Object.values(data);
    }

    return [];
}

// ================= LAY DANH MUC TU URL =================
function getCurrentCategory() {
    const params = new URLSearchParams(window.location.search);
    return params.get("category") || "";
}

// ================= CHUAN HOA DANH MUC =================
function normalizeCategory(category) {
    return String(category || "")
        .trim()
        .toLowerCase();
}

// ================= TEN HIEN THI DANH MUC =================
function getCategoryDisplayName(category) {

    const categoryNames = {
        "bestSeller": "Sản phẩm bán chạy",
        "gấu teddy": "Gấu Teddy",
        "hoạt hình": "Hoạt hình",
        "gấu hoạt hình": "Gấu hoạt hình",
        "gấu bông": "Gấu bông",
        "thú bông": "Thú bông",
        "gối bông": "Gối bông",
        "phụ kiện": "Phụ kiện"
    };

    return categoryNames[category]
        || categoryNames[normalizeCategory(category)]
        || category
        || "Danh mục sản phẩm";
}

// ================= TAO THE SAN PHAM =================
function createCategoryProductCard(product) {

    const image = getCategoryImage(product);
    const name = escapeHTML(product.name || "Sản phẩm");
    const price = formatPrice(product.price);
    const oldPrice = Number(product.oldPrice || 0);
    const productId = encodeURIComponent(product.id);

    return `
        <a href="./chitietsanpham.html?id=${productId}"
            class="group block bg-white rounded-2xl
                   overflow-hidden border border-pink-100
                   shadow-sm hover:shadow-xl
                   transition duration-300">

            <!-- ẢNH -->
            <div class="relative overflow-hidden bg-pink-50">

                <img src="${escapeHTML(image)}"
                    alt="${name}"
                    class="w-full h-[200px] md:h-[280px]
                           object-cover group-hover:scale-105
                           transition duration-500"
                    loading="lazy"
                    onerror="this.onerror=null;
                    this.src='./assets/no-image.png';">

            </div>

            <!-- THÔNG TIN -->
            <div class="p-3 md:p-4">

                <h3 class="text-gray-800 font-semibold
                           text-sm md:text-base
                           line-clamp-2 min-h-[42px]
                           group-hover:text-pink-500
                           transition">

                    ${name}

                </h3>

                <!-- GIÁ -->
                <div class="mt-3 flex flex-wrap
                            items-center gap-2">

                    <span class="text-pink-600
                                 font-bold text-base md:text-lg">

                        ${escapeHTML(price)}

                    </span>

                    ${
                        oldPrice > Number(product.price || 0)
                        ? `
                            <span class="text-gray-400
                                         text-xs md:text-sm
                                         line-through">

                                ${escapeHTML(formatPrice(oldPrice))}

                            </span>
                        `
                        : ""
                    }

                </div>

            </div>

        </a>
    `;
}

// ================= HIEN SAN PHAM =================
function renderCategoryProducts(products) {

    const container = document.getElementById("categoryProducts");
    const empty = document.getElementById("emptyProducts");
    const count = document.getElementById("productCount");

    if (!container) return;

    if (count) {
        count.textContent = `${products.length} sản phẩm`;
    }

    if (!products.length) {

        container.innerHTML = "";

        empty?.classList.remove("hidden");

        return;
    }

    empty?.classList.add("hidden");

    container.innerHTML = products
        .map(createCategoryProductCard)
        .join("");
}

// ================= LOC SAN PHAM =================
function filterCategoryProducts() {

    const category = getCurrentCategory();
    const allProducts = getCategoryProductList();

    // DANH MỤC BÁN CHẠY
    if (category === "bestSeller") {
        return allProducts.filter(product =>
            product.bestSeller === true
        );
    }

    // DANH MỤC THÔNG THƯỜNG
    return allProducts.filter(product => {

        return normalizeCategory(product.category)
            === normalizeCategory(category);

    });
}

// ================= SAP XEP =================
function sortCategoryProducts(products) {

    const sortValue = document.getElementById("sortProducts")?.value
        || "default";

    const sorted = [...products];

    switch (sortValue) {

        case "priceAsc":
            sorted.sort((a, b) =>
                Number(a.price || 0) - Number(b.price || 0)
            );
            break;

        case "priceDesc":
            sorted.sort((a, b) =>
                Number(b.price || 0) - Number(a.price || 0)
            );
            break;

        case "nameAsc":
            sorted.sort((a, b) =>
                String(a.name || "").localeCompare(
                    String(b.name || ""),
                    "vi"
                )
            );
            break;
    }

    return sorted;
}

// ================= CAP NHAT HIEN THI =================
function updateCategoryDisplay() {

    const products = filterCategoryProducts();
    const sorted = sortCategoryProducts(products);

    renderCategoryProducts(sorted);
}

// ================= TIEU DE DANH MUC =================
function updateCategoryTitle() {

    const category = getCurrentCategory();

    // CHUYỂN MÃ DANH MỤC THÀNH TÊN HIỂN THỊ
    const displayName = getCategoryDisplayName(category);

    const title = document.getElementById("categoryTitle");

    const breadcrumb = document.getElementById("breadcrumbCategory");

    // ĐỔI TÊN TAB TRÌNH DUYỆT
    document.title = `${displayName} | TRUNG BEAR`;

    // TIÊU ĐỀ LỚN
    if (title) {
        title.textContent = displayName;
    }

    // BREADCRUMB
    if (breadcrumb) {
        breadcrumb.textContent = displayName;
    }
}

// ================= LOAD HEADER =================
async function loadCategoryHeader() {

    try {

        const response = await fetch("./header.html");

        if (!response.ok) {
            throw new Error("Không tải được header.html");
        }

        const data = await response.text();

        const container = document.getElementById("shared-header");

        if (container) {

            container.innerHTML = data;

            // GẮN TÌM KIẾM SAU KHI TẢI HEADER
            setupCategorySearch();

            // CẬP NHẬT GIỎ HÀNG
            updateCartBadge();
        }

    } catch (error) {

        console.error("Lỗi tải Header:", error);

    }
}

// ================= LOAD FOOTER =================
async function loadCategoryFooter() {

    try {

        const response = await fetch("./footer.html");

        if (!response.ok) {
            throw new Error("Không tải được footer.html");
        }

        const data = await response.text();

        const container = document.getElementById("shared-footer");

        if (container) {
            container.innerHTML = data;
        }

    } catch (error) {

        console.error("Lỗi tải Footer:", error);

    }
}

// ================= TIM KIEM =================
function setupCategorySearch() {

    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");

    if (!searchForm || !searchInput) return;

    if (searchForm.dataset.searchBound === "true") return;

    searchForm.dataset.searchBound = "true";

    searchForm.addEventListener("submit", function(e) {

        e.preventDefault();

        const keyword = searchInput.value
            .trim()
            .toLowerCase();

        const allProducts = getCategoryProductList();

        const result = allProducts.filter(product => {

            const name = String(product.name || "")
                .toLowerCase();

            const category = String(product.category || "")
                .toLowerCase();

            const brand = String(product.brand || "")
                .toLowerCase();

            return name.includes(keyword)
                || category.includes(keyword)
                || brand.includes(keyword);

        });

        // HIỂN THỊ TẤT CẢ KẾT QUẢ TÌM KIẾM
        const container = document.getElementById("categoryProducts");

        const empty = document.getElementById("emptyProducts");

        const count = document.getElementById("productCount");

        if (count) {
            count.textContent =
                `${result.length} sản phẩm tìm được`;
        }

        if (result.length === 0) {

            container.innerHTML = "";

            empty?.classList.remove("hidden");

            return;
        }

        empty?.classList.add("hidden");

        container.innerHTML = result
            .map(createCategoryProductCard)
            .join("");

        document.getElementById("categoryProducts")
            ?.scrollIntoView({
                behavior: "smooth"
            });

    });
}

// ================= CAP NHAT GIO HANG =================
function updateCartBadge() {

    const badge = document.getElementById("cartBadge");

    if (!badge) return;

    let cart = [];

    try {
        cart = JSON.parse(
            localStorage.getItem("trungBearCart") || "[]"
        );
    } catch (error) {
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

// ================= LANG NGHE GIO HANG =================
window.addEventListener("storage", function(e) {

    if (e.key === "trungBearCart") {
        updateCartBadge();
    }

});

window.addEventListener("cartUpdated", updateCartBadge);

// ================= KHOI TAO =================
document.addEventListener("DOMContentLoaded", function() {

    updateCategoryTitle();

    updateCategoryDisplay();

    document.getElementById("sortProducts")
        ?.addEventListener("change", updateCategoryDisplay);

    loadCategoryHeader();

    loadCategoryFooter();

});
