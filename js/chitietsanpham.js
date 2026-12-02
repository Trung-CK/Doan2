//CHI TIẾT SẢN PHẨM

document.addEventListener("DOMContentLoaded", async function () {

    // CẤU HÌNH NGÂN HÀNG

    const BANK_CONFIG = {
        bankName: "VIETTINBANK",
        accountName: "CAO KY TRUNG",
        accountNumber: "108621008206"
    };

    const CART_KEY = "trungBearCart";
    const ORDER_KEY = "trungBearOrders";

    // HÀM HỖ TRỢ

    function formatPrice(value) {
        let price = Number(value || 0);

        return price.toLocaleString("vi-VN") + "đ";
    }

    function getProductId(p) {
        return p.id ?? p.maSP;
    }

    function getProductName(p) {
        return p.name || p.tenSP || p.ten || "Sản phẩm";
    }

    function getProductImage(p) {
        return p.images?.[0] ||
               p.image ||
               p.imageUrl ||
               p.img ||
               p.hinhAnh ||
               "";
    }

    function getProductPrice(p) {
        let price = p.price ?? p.donGia ?? p.gia ?? 0;

        if (typeof price === "string") {
            price = price.replace(/[^\d]/g, "");
        }

        return Number(price) || 0;
    }

    function getAllProducts() {

        if (typeof getStoreProducts === "function") {
            const stored = getStoreProducts();
            return Array.isArray(stored) ? stored : [];
        }

        try {
            const adminProducts = JSON.parse(
                localStorage.getItem("trungBearAdminProducts") || "[]"
            );

            return Array.isArray(adminProducts) ? adminProducts : [];
        } catch (error) {
            console.error("Lỗi đọc sản phẩm quản trị:", error);
            return [];
        }
    }

    function getCart() {
        try {
            return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
        } catch (error) {
            return [];
        }
    }

    function saveCart(cart) {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }

    function updateCartBadge() {

        const badge = document.getElementById("cartBadge");

        if (!badge) return;

        const cart = getCart();

        const totalQuantity = cart.reduce(
            (sum, item) => sum + Number(item.quantity || 0),
            0
        );

        badge.textContent = totalQuantity;
    }

    // =========================================
    // TẢI HEADER VÀ FOOTER
    // =========================================

    async function loadSharedLayout() {

        try {
            const response = await fetch("./header.html");

            if (response.ok) {
                document.getElementById("shared-header").innerHTML =
                    await response.text();

                updateCartBadge();
            }
        } catch (error) {
            console.error("Lỗi tải Header:", error);
        }

        try {
            const response = await fetch("./footer.html");

            if (response.ok) {
                document.getElementById("shared-footer").innerHTML =
                    await response.text();
            }
        } catch (error) {
            console.error("Lỗi tải Footer:", error);
        }
    }

    await loadSharedLayout();

    // =========================================
    // LẤY SẢN PHẨM
    // =========================================

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    const allProducts = getAllProducts();

    const product = allProducts.find(
        p => String(getProductId(p)) === String(id)
    );

    const detail = document.getElementById("productDetail");
    const notFound = document.getElementById("productNotFound");

    if (!product) {

        detail.classList.add("hidden");
        notFound.classList.remove("hidden");

        return;
    }

    const productId = getProductId(product);
    const productName = getProductName(product);
    const productImages = Array.isArray(product.images)
        ? product.images
        : [getProductImage(product)].filter(Boolean);

    // =========================================
    // THÔNG TIN SẢN PHẨM
    // =========================================

    document.title = productName + " | TRUNG BEAR";

    document.getElementById("breadcrumbCategory").textContent =
        product.category || "Sản phẩm";

    document.getElementById("breadcrumbName").textContent =
        productName;

    document.getElementById("productCategory").textContent =
        product.category || "";

    document.getElementById("productName").textContent =
        productName;

    document.getElementById("productReviews").textContent =
        `(${product.reviews || 0} đánh giá)`;

    const rating = Math.max(
        0,
        Math.min(5, Math.round(Number(product.rating || 5)))
    );

    document.getElementById("productRating").textContent =
        "★".repeat(rating) + "☆".repeat(5 - rating);

    document.getElementById("productDescription").textContent =
        product.description || "Chưa có mô tả sản phẩm.";

    // =========================================
    // BADGE
    // =========================================

    const badge = document.getElementById("productBadge");

    if (product.discount || product.badge) {
        badge.textContent = product.discount || product.badge;
        badge.classList.remove("hidden");
    }

    // =========================================
    // GIÁ CŨ
    // =========================================

    const oldPrice = document.getElementById("productOldPrice");

    if (product.oldPrice) {
        oldPrice.textContent = formatPrice(product.oldPrice);
        oldPrice.classList.remove("hidden");
    }

    // =========================================
    // GIẢM GIÁ
    // =========================================

    const discount = document.getElementById("productDiscount");

    if (product.discount) {
        discount.textContent = product.discount;
        discount.classList.remove("hidden");
    }

    // =========================================
    // HÌNH ẢNH
    // =========================================

    const mainImage = document.getElementById("mainProductImage");
    const thumbs = document.getElementById("thumbnailList");

    mainImage.alt = productName;

    if (productImages.length > 0) {

        productImages.forEach((src, index) => {

            const btn = document.createElement("button");

            btn.type = "button";

            btn.className =
                "aspect-square rounded-2xl overflow-hidden border-2 border-transparent hover:border-[#f58fa5] transition";

            const img = document.createElement("img");

            img.src = src;
            img.alt = productName;
            img.className = "w-full h-full object-cover";

            btn.appendChild(img);

            btn.addEventListener("click", () => {

                mainImage.src = src;

                thumbs.querySelectorAll("button").forEach(b => {
                    b.classList.remove("border-[#f58fa5]");
                });

                btn.classList.add("border-[#f58fa5]");

            });

            thumbs.appendChild(btn);

            if (index === 0) {
                btn.click();
            }

        });

    } else {
        mainImage.src = "";
    }

    // =========================================
    // KÍCH THƯỚC
    // =========================================

    const priceElement = document.getElementById("productPrice");
    const stockElement = document.getElementById("productStock");
    const sizeList = document.getElementById("sizeList");
    const quantityInput = document.getElementById("quantityInput");

    const sizes = Array.isArray(product.sizes)
        ? product.sizes
        : [];

    let selectedSize = sizes.length > 0
        ? sizes[0]
        : {
            name: "Mặc định",
            price: getProductPrice(product)
        };

    function getSelectedPrice() {
        return Number(selectedSize.price ?? getProductPrice(product)) || 0;
    }

    function getStock() {
        return Math.max(0, Number(product.stock || 0));
    }

    function renderPrice() {

        const stockCount = getStock();

        priceElement.textContent =
            formatPrice(getSelectedPrice());

        stockElement.textContent =
            stockCount > 0
                ? `Còn ${stockCount} sản phẩm`
                : "Hết hàng";

        quantityInput.max = stockCount;

        if (stockCount <= 0) {
            quantityInput.value = 1;
        } else if (Number(quantityInput.value) > stockCount) {
            quantityInput.value = stockCount;
        }

    }

    sizes.forEach((size, index) => {

        const btn = document.createElement("button");

        btn.type = "button";
        btn.textContent = size.name;

        btn.className =
            "px-5 py-2.5 rounded-xl border-2 border-gray-200 text-gray-700 font-semibold hover:border-[#f58fa5] hover:text-[#f58fa5] transition";

        btn.addEventListener("click", () => {

            selectedSize = size;

            sizeList.querySelectorAll("button").forEach(b => {
                b.classList.remove(
                    "border-[#f58fa5]",
                    "text-[#f58fa5]",
                    "bg-pink-50"
                );
            });

            btn.classList.add(
                "border-[#f58fa5]",
                "text-[#f58fa5]",
                "bg-pink-50"
            );

            renderPrice();

        });

        sizeList.appendChild(btn);

        if (index === 0) {
            btn.click();
        }

    });

    if (sizes.length === 0) {

        renderPrice();

        sizeList.innerHTML = `
            <p class="text-gray-500">
                Sản phẩm không có lựa chọn kích thước.
            </p>
        `;

    }

    // =========================================
    // THÔNG TIN SẢN PHẨM
    // =========================================

    const productDetails = document.getElementById("productDetails");

    productDetails.innerHTML = Object.entries(product.info || {})
        .map(([key, value]) => `
            <li class="flex gap-2">
                <span class="text-[#f58fa5]">✓</span>
                <span>${key}: ${value}</span>
            </li>
        `)
        .join("");

    // =========================================
    // SỐ LƯỢNG
    // =========================================

    document.getElementById("minusBtn").addEventListener("click", () => {

        quantityInput.value = Math.max(
            1,
            Number(quantityInput.value || 1) - 1
        );

    });

    document.getElementById("plusBtn").addEventListener("click", () => {

        const stock = getStock();

        if (stock <= 0) {
            alert("Sản phẩm đã hết hàng.");
            return;
        }

        quantityInput.value = Math.min(
            stock,
            Number(quantityInput.value || 1) + 1
        );

    });

    quantityInput.addEventListener("change", () => {

        const stock = getStock();

        if (stock <= 0) {
            quantityInput.value = 1;
            return;
        }

        quantityInput.value = Math.max(
            1,
            Math.min(stock, Number(quantityInput.value || 1))
        );

    });

    // =========================================
    // THÊM VÀO GIỎ HÀNG
    // =========================================

    document.getElementById("addCartBtn").addEventListener("click", () => {

        const stock = getStock();

        if (stock <= 0) {
            alert("Sản phẩm hiện đã hết hàng.");
            return;
        }

        const qty = Math.max(
            1,
            Math.min(stock, Number(quantityInput.value || 1))
        );

        const cart = getCart();

        // Khóa theo ID và kích thước
        const key = `${productId}-${selectedSize.name}`;

        const found = cart.find(item => {
            return item.key
                ? String(item.key) === String(key)
                : String(item.productId) === String(productId) &&
                  String(item.size || "Mặc định") === String(selectedSize.name);
        });

        if (found) {

            if (Number(found.quantity || 0) + qty > stock) {
                alert("Số lượng trong giỏ vượt quá tồn kho.");
                return;
            }

            found.quantity = Number(found.quantity || 0) + qty;

            found.price = getSelectedPrice();
            found.size = selectedSize.name;
            found.name = productName;
            found.image = productImages[0] || "";

        } else {

            cart.push({
                key: key,
                productId: String(productId),
                name: productName,
                size: selectedSize.name,
                price: getSelectedPrice(),
                image: productImages[0] || "",
                quantity: qty
            });

        }

        saveCart(cart);
        updateCartBadge();

        alert(`Đã thêm ${qty} sản phẩm vào giỏ hàng!`);

    });

    // =========================================
    // POPUP ĐẶT HÀNG
    // =========================================

    const modal = document.getElementById("paymentModal");

    const buyNowBtn = document.getElementById("buyNowBtn");

    const closeModalBtn = document.getElementById("closePaymentModal");

    const cancelBtn = document.getElementById("cancelPayment");

    const paymentForm = document.getElementById("paymentForm");

    const bankInfo = document.getElementById("bankTransferInfo");

    const orderProductInfo = document.getElementById("orderProductInfo");

    const orderTotal = document.getElementById("orderTotal");

    const bankAmountDisplay = document.getElementById("bankAmountDisplay");

    const bankTransferNote = document.getElementById("bankTransferNote");

    let currentOrderTotal = 0;
    let currentOrderItem = null;

    function openModal() {

        if (getStock() <= 0) {
            alert("Sản phẩm hiện đã hết hàng.");
            return;
        }

        const qty = Math.max(
            1,
            Math.min(getStock(), Number(quantityInput.value || 1))
        );

        currentOrderTotal = getSelectedPrice() * qty;

        currentOrderItem = {
            productId: String(productId),
            name: productName,
            size: selectedSize.name,
            price: getSelectedPrice(),
            image: productImages[0] || "",
            quantity: qty
        };

        orderProductInfo.innerHTML = `
            <div class="flex gap-4 items-center">

                <img src="${currentOrderItem.image}"
                     class="w-24 h-24 rounded-xl object-cover">

                <div class="flex-1">

                    <p class="font-bold text-gray-800">
                        ${currentOrderItem.name}
                    </p>

                    <p class="text-gray-500 mt-1">
                        Kích thước: ${currentOrderItem.size}
                    </p>

                    <p class="text-gray-500 mt-1">
                        Số lượng: ${qty}
                    </p>

                    <p class="font-bold text-[#f58fa5] mt-2">
                        ${formatPrice(currentOrderTotal)}
                    </p>

                </div>

            </div>
        `;

        orderTotal.textContent =
            formatPrice(currentOrderTotal);

        bankAmountDisplay.textContent =
            formatPrice(currentOrderTotal);

        bankTransferNote.value =
            "TRUNGBEAR " + Date.now().toString().slice(-6);

        document.getElementById("bankNameDisplay").textContent =
            BANK_CONFIG.bankName;

        document.getElementById("bankAccountNameDisplay").textContent =
            BANK_CONFIG.accountName;

        document.getElementById("bankAccountNumberDisplay").textContent =
            BANK_CONFIG.accountNumber;

        bankInfo.classList.add("hidden");

        document.querySelector(
            'input[name="paymentMethod"][value="COD"]'
        ).checked = true;

        modal.classList.remove("hidden");

        document.body.style.overflow = "hidden";

    }

    function closeModal() {

        modal.classList.add("hidden");

        document.body.style.overflow = "";

    }

    buyNowBtn.addEventListener("click", openModal);

    closeModalBtn.addEventListener("click", closeModal);

    cancelBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", event => {

        if (event.target === modal) {
            closeModal();
        }

    });

    // =========================================
    // PHƯƠNG THỨC THANH TOÁN
    // =========================================

    document.querySelectorAll('input[name="paymentMethod"]')
        .forEach(radio => {

            radio.addEventListener("change", () => {

                if (radio.value === "BANK" && radio.checked) {
                    bankInfo.classList.remove("hidden");
                }

                if (radio.value === "COD" && radio.checked) {
                    bankInfo.classList.add("hidden");
                }

            });

        });

    // =========================================
    // COPY NỘI DUNG CHUYỂN KHOẢN
    // =========================================

    document.getElementById("copyTransferNote")
        .addEventListener("click", async () => {

            try {

                await navigator.clipboard.writeText(
                    bankTransferNote.value
                );

                alert("Đã sao chép nội dung chuyển khoản!");

            } catch (error) {

                bankTransferNote.select();

                document.execCommand("copy");

                alert("Đã sao chép nội dung chuyển khoản!");

            }

        });

    // =========================================
    // XÁC NHẬN ĐẶT HÀNG
    // =========================================

    paymentForm.addEventListener("submit", event => {

        event.preventDefault();

        const customerName =
            document.getElementById("customerName").value.trim();

        const customerPhone =
            document.getElementById("customerPhone").value.trim();

        const customerAddress =
            document.getElementById("customerAddress").value.trim();

        const customerNote =
            document.getElementById("customerNote").value.trim();

        const paymentMethod =
            document.querySelector(
                'input[name="paymentMethod"]:checked'
            ).value;

        if (!customerName || !customerPhone || !customerAddress) {
            alert("Vui lòng nhập đầy đủ thông tin khách hàng.");
            return;
        }

        const order = {

            id: "DH" + Date.now(),

            createdAt: new Date().toISOString(),

            customerName: customerName,

            phone: customerPhone,

            address: customerAddress,

            note: customerNote,

            items: [currentOrderItem],

            productId: currentOrderItem.productId,

            productName: currentOrderItem.name,

            image: currentOrderItem.image,

            size: currentOrderItem.size,

            price: currentOrderItem.price,

            quantity: currentOrderItem.quantity,

            total: currentOrderTotal,

            paymentMethod: paymentMethod,

            paymentStatus: paymentMethod === "BANK"
                ? "Chờ thanh toán"
                : "Chưa thanh toán",

            status: "Chờ xác nhận"

        };

        // LƯU ĐƠN HÀNG
        let orders = [];

        try {
            orders = JSON.parse(
                localStorage.getItem(ORDER_KEY) || "[]"
            );
        } catch (error) {
            orders = [];
        }

        orders.push(order);

        localStorage.setItem(ORDER_KEY, JSON.stringify(orders));

        localStorage.setItem(
            "trungBearLastOrder",
            JSON.stringify(order)
        );

        closeModal();

        paymentForm.reset();

        bankInfo.classList.add("hidden");

        if (paymentMethod === "BANK") {

            alert(
                "Đặt hàng thành công!\n\n" +
                "Vui lòng chuyển khoản theo thông tin ngân hàng.\n" +
                "Mã đơn hàng: " + order.id
            );

        } else {

            alert(
                "Đặt hàng thành công!\n\n" +
                "Cửa hàng sẽ liên hệ xác nhận đơn hàng của bạn.\n" +
                "Mã đơn hàng: " + order.id
            );

        }

    });

    // =========================================
    // SẢN PHẨM LIÊN QUAN
    // =========================================

    const related = allProducts
        .filter(p => p && String(getProductId(p)) !== String(productId))
        .slice(0, 4);

    document.getElementById("relatedProducts").innerHTML =
        related.map(p => {

            const pImages = Array.isArray(p.images)
                ? p.images
                : [getProductImage(p)];

            const pPrice = Array.isArray(p.sizes) && p.sizes.length > 0
                ? Number(p.sizes[0].price || 0)
                : getProductPrice(p);

            const pName = getProductName(p);

            return `
                <a href="chitietsanpham.html?id=${encodeURIComponent(getProductId(p))}"
                   class="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition">

                    <div class="aspect-square bg-gray-100 overflow-hidden">

                        <img src="${pImages[0] || ""}"
                             alt="${pName}"
                             class="w-full h-full object-cover group-hover:scale-105 transition duration-500">

                    </div>

                    <div class="p-4">

                        <p class="text-xs text-gray-400">
                            ${p.category || ""}
                        </p>

                        <h3 class="mt-1 font-semibold text-gray-800 line-clamp-2 min-h-[48px]">
                            ${pName}
                        </h3>

                        <p class="mt-2 text-lg font-bold text-[#f58fa5]">
                            ${formatPrice(pPrice)}
                        </p>

                    </div>

                </a>
            `;

        }).join("");

});