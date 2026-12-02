/* =========================================
   TRUNG BEAR - GỢI Ý TÌM KIẾM
========================================= */

(function () {

    const STORAGE_KEY = "trungBearAdminProducts";

    function normalizeProducts(data) {
        if (Array.isArray(data)) return data;

        if (data && typeof data === "object") {
            return Object.values(data);
        }

        return [];
    }

    function getSearchProducts() {
        if (typeof getStoreProducts === "function") {
            return normalizeProducts(getStoreProducts());
        }

        try {
            const adminData = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );

            return Array.isArray(adminData) ? adminData : [];
        } catch (error) {
            console.warn("Lỗi lấy sản phẩm từ trang quản trị:", error);
            return [];
        }
    }

    function normalizeText(text) {
        return String(text || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d")
            .trim();
    }

    function getPrice(product) {
        let price = product.price ?? product.donGia ?? product.gia ?? 0;

        if (typeof price === "string") {
            price = price.replace(/[^\d]/g, "");
        }

        return Number(price) || 0;
    }

    function getImage(product) {
        let image = product.image ||
            product.imageUrl ||
            product.img ||
            product.hinhAnh ||
            "";

        if (!image && Array.isArray(product.images) && product.images.length) {
            image = product.images[0];
        }

        image = String(image || "").trim();

        if (!image) {
            return "./assets/logo.png";
        }

        if (image.indexOf("assets./") !== -1) {
            image = image.replace("assets./", "./assets/");
        } else if (image.indexOf("assets/") === 0) {
            image = "./" + image;
        }

        return image;
    }

    function findProducts(keyword) {
        const key = normalizeText(keyword);

        if (!key) return [];

        return getSearchProducts().filter(function (product) {
            const name = normalizeText(product.name);
            const category = normalizeText(product.category);
            const description = normalizeText(product.description);
            const brand = normalizeText(product.brand);

            return name.indexOf(key) !== -1 ||
                category.indexOf(key) !== -1 ||
                description.indexOf(key) !== -1 ||
                brand.indexOf(key) !== -1;
        });
    }

    function escapeHTML(text) {
        return String(text)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function bindSearchSuggestions() {
        const searchInput = document.getElementById("searchInput");
        const searchForm = document.getElementById("searchForm");
        const searchSuggestions = document.getElementById("searchSuggestions");

        if (!searchInput || !searchForm || !searchSuggestions) return;
        if (searchInput.dataset.suggestBound === "true") return;

        searchInput.dataset.suggestBound = "true";

        function hideSuggestions() {
            searchSuggestions.classList.add("hidden");
            searchSuggestions.innerHTML = "";
        }

        function renderSuggestions(keyword) {
            if (!String(keyword || "").trim()) {
                hideSuggestions();
                return;
            }

            const results = findProducts(keyword).slice(0, 8);

            searchSuggestions.classList.remove("hidden");

            if (!results.length) {
                searchSuggestions.innerHTML =
                    '<div class="p-5 text-center text-gray-500">' +
                        '<i class="fa-solid fa-magnifying-glass text-2xl text-pink-300 mb-2"></i>' +
                        '<p>Không tìm thấy sản phẩm phù hợp.</p>' +
                    '</div>';
                return;
            }

            searchSuggestions.innerHTML = results.map(function (product) {
                const image = escapeHTML(getImage(product));
                const price = getPrice(product).toLocaleString("vi-VN");
                const id = encodeURIComponent(product.id ?? "");
                const name = escapeHTML(product.name || "Sản phẩm");
                const category = escapeHTML(product.category || "");

                return (
                    '<a href="./chitietsanpham.html?id=' + id + '" ' +
                        'class="flex items-center gap-3 px-4 py-3 hover:bg-pink-50 transition border-b border-gray-100 last:border-0">' +
                        '<img src="' + image + '" alt="' + name + '" ' +
                            'class="w-14 h-14 object-cover rounded-lg shrink-0 bg-pink-50" ' +
                            'onerror="this.src=\'./assets/logo.png\'">' +
                        '<div class="flex-1 min-w-0">' +
                            '<p class="font-medium text-gray-700 text-sm truncate">' + name + '</p>' +
                            (category
                                ? '<p class="text-xs text-gray-400 mt-0.5 truncate">' + category + '</p>'
                                : '') +
                            '<p class="text-[#e98a9e] font-bold text-sm mt-1">' + price + 'đ</p>' +
                        '</div>' +
                        '<i class="fa-solid fa-chevron-right text-gray-300 text-xs"></i>' +
                    '</a>'
                );
            }).join("");
        }

        searchInput.addEventListener("input", function () {
            renderSuggestions(this.value);
        });

        searchInput.addEventListener("focus", function () {
            if (this.value.trim()) {
                renderSuggestions(this.value);
            }
        });

        searchForm.addEventListener("submit", function () {
            hideSuggestions();
        });

        document.addEventListener("click", function (event) {
            const box = document.getElementById("searchBox");

            if (box && !box.contains(event.target)) {
                searchSuggestions.classList.add("hidden");
            }
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                hideSuggestions();
            }
        });
    }

    bindSearchSuggestions();

    const header = document.getElementById("shared-header");

    if (header) {
        const observer = new MutationObserver(bindSearchSuggestions);
        observer.observe(header, { childList: true, subtree: true });
    } else {
        document.addEventListener("DOMContentLoaded", bindSearchSuggestions);
    }

})();
