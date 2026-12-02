
//   TRUNG BEAR - GIỎ HÀNG

document.addEventListener("DOMContentLoaded", async function () {

      // TẢI HEADER VÀ FOOTER

    async function loadSharedLayout() {

        try {
            const response = await fetch("./header.html");

            if (!response.ok) {
                throw new Error("Không tải được header.html");
            }

            document.getElementById("shared-header").innerHTML =
                await response.text();

        } catch (error) {
            console.error("Lỗi tải Header:", error);
        }

        try {
            const response = await fetch("./footer.html");

            if (!response.ok) {
                throw new Error("Không tải được footer.html");
            }

            document.getElementById("shared-footer").innerHTML =
                await response.text();

        } catch (error) {
            console.error("Lỗi tải Footer:", error);
        }

        updateCartBadgeLocal();

    }

    await loadSharedLayout();


     //  HÀM HỖ TRỢ

    const CART_KEY = "trungBearCart";
    const ORDER_KEY = "trungBearOrders";

    function getCartData() {

        try {
            return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
        } catch (error) {
            console.error("Lỗi đọc giỏ hàng:", error);
            return [];
        }

    }

    function saveCartData(cart) {

        localStorage.setItem(CART_KEY, JSON.stringify(cart));

        updateCartBadgeLocal();

    }

    function formatPrice(value) {

        return Number(value || 0).toLocaleString("vi-VN") + "đ";

    }

    function getItemKey(item) {

        if (item.key) {
            return String(item.key);
        }

        return `${item.productId}-${item.size || "Mặc định"}`;

    }

    function getItemImage(item) {

        return item.image ||
               item.images?.[0] ||
               "./assets/no-image.png";

    }

    function getItemName(item) {

        return item.name || "Sản phẩm";

    }

    function escapeHTML(value) {

        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");

    }

    function escapeAttribute(value) {

        return escapeHTML(value);

    }


//       CẬP NHẬT BADGE GIỎ HÀNG

    function updateCartBadgeLocal() {

        const badge = document.getElementById("cartBadge");

        if (!badge) return;

        const cart = getCartData();

        const totalQuantity = cart.reduce(
            (sum, item) => sum + Number(item.quantity || 0),
            0
        );

        badge.textContent = totalQuantity;

    }

//       HIỂN THỊ GIỎ HÀNG

    function renderCart() {

        const cart = getCartData();

        const cartItems = document.getElementById("cartItems");

        const checkoutBtn = document.getElementById("checkoutBtn");

        if (!cartItems || !checkoutBtn) return;

        updateCartBadgeLocal();


        /* GIỎ HÀNG TRỐNG */

        if (cart.length === 0) {

            cartItems.innerHTML = `
                <div class="py-16 text-center">

                    <div class="text-6xl mb-4">
                        🧸
                    </div>

                    <h3 class="text-xl font-bold text-gray-700">
                        Giỏ hàng đang trống
                    </h3>

                    <p class="text-gray-500 mt-2">
                        Bạn chưa thêm sản phẩm nào vào giỏ hàng.
                    </p>

                    <a href="./index.html"
                       class="inline-block mt-6 px-6 py-3 bg-[#f48ca7] text-white rounded-xl font-semibold hover:bg-[#e87596] transition">

                        Mua sắm ngay

                    </a>

                </div>
            `;

            document.getElementById("cartTotalQuantity").textContent = 0;

            document.getElementById("cartSubtotal").textContent = "0đ";

            document.getElementById("cartTotal").textContent = "0đ";

            checkoutBtn.disabled = true;

            return;

        }


        /* HIỂN THỊ SẢN PHẨM */

        cartItems.innerHTML = cart.map(item => {

            const quantity = Number(item.quantity || 1);

            const price = Number(item.price || 0);

            const total = price * quantity;

            const key = getItemKey(item);

            const safeKey = escapeAttribute(key);

            return `
                <div class="p-4 md:px-6 md:py-5">

                    <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">

                        <!-- SẢN PHẨM -->

                        <div class="md:col-span-6">

                            <div class="flex gap-4 items-center">

                                <img src="${escapeAttribute(getItemImage(item))}"
                                     alt="${escapeAttribute(getItemName(item))}"
                                     class="w-24 h-24 md:w-28 md:h-28 object-cover rounded-xl border border-pink-100 flex-shrink-0"
                                     onerror="this.src='./assets/no-image.png'">

                                <div class="min-w-0">

                                    <a href="./chitietsanpham.html?id=${encodeURIComponent(item.productId)}"
                                       class="font-semibold text-gray-800 hover:text-pink-500 line-clamp-2">

                                        ${escapeHTML(getItemName(item))}

                                    </a>

                                    <p class="text-sm text-gray-500 mt-2">

                                        Kích thước:

                                        <span class="font-medium text-gray-700">
                                            ${escapeHTML(item.size || "Mặc định")}
                                        </span>

                                    </p>

                                    <button type="button"
                                            data-remove="${safeKey}"
                                            class="mt-2 text-sm text-red-500 hover:text-red-700">

                                        <i class="fa-solid fa-trash mr-1"></i>
                                        Xóa

                                    </button>

                                </div>

                            </div>

                        </div>


                        <!-- ĐƠN GIÁ -->

                        <div class="md:col-span-2 text-center">

                            <div class="md:hidden text-xs text-gray-400 mb-1">
                                Đơn giá
                            </div>

                            <span class="font-medium">
                                ${formatPrice(price)}
                            </span>

                        </div>


                        <!-- SỐ LƯỢNG -->

                        <div class="md:col-span-2 flex justify-center">

                            <div class="inline-flex items-center border border-pink-200 rounded-lg overflow-hidden">

                                <button type="button"
                                        data-minus="${safeKey}"
                                        class="w-9 h-9 hover:bg-pink-50 text-gray-600">

                                    −

                                </button>

                                <span class="w-10 text-center font-medium">

                                    ${quantity}

                                </span>

                                <button type="button"
                                        data-plus="${safeKey}"
                                        class="w-9 h-9 hover:bg-pink-50 text-gray-600">

                                    +

                                </button>

                            </div>

                        </div>


                        <!-- THÀNH TIỀN -->

                        <div class="md:col-span-2 text-center">

                            <div class="md:hidden text-xs text-gray-400 mb-1">
                                Thành tiền
                            </div>

                            <span class="font-bold text-[#f48ca7]">

                                ${formatPrice(total)}

                            </span>

                        </div>

                    </div>

                </div>
            `;

        }).join("");


        /* CẬP NHẬT TỔNG TIỀN */

        updateCartSummary(cart);

        checkoutBtn.disabled = false;


        /* NÚT GIẢM */

        cartItems.querySelectorAll("[data-minus]").forEach(button => {

            button.addEventListener("click", function () {

                changeQuantity(button.dataset.minus, -1);

            });

        });


        /* NÚT TĂNG */

        cartItems.querySelectorAll("[data-plus]").forEach(button => {

            button.addEventListener("click", function () {

                changeQuantity(button.dataset.plus, 1);

            });

        });


        /* NÚT XÓA */

        cartItems.querySelectorAll("[data-remove]").forEach(button => {

            button.addEventListener("click", function () {

                removeFromCart(button.dataset.remove);

            });

        });

    }


//       CẬP NHẬT TỔNG TIỀN

    function updateCartSummary(cart) {

        const totalQuantity = cart.reduce(
            (sum, item) => sum + Number(item.quantity || 0),
            0
        );

        const totalPrice = cart.reduce(
            (sum, item) =>
                sum + Number(item.price || 0) * Number(item.quantity || 0),
            0
        );

        document.getElementById("cartTotalQuantity").textContent =
            totalQuantity;

        document.getElementById("cartSubtotal").textContent =
            formatPrice(totalPrice);

        document.getElementById("cartTotal").textContent =
            formatPrice(totalPrice);

    }


//       KIỂM TRA TỒN KHO

    function getProductStock(productId) {

        let product = null;

        if (typeof findProduct === "function") {
            product = findProduct(productId);
        }

        if (!product && typeof getStoreProducts === "function") {

            const products = getStoreProducts();

            product = products.find(p =>
                String(p.id ?? p.maSP) === String(productId)
            );

        }

        if (!product) return null;

        const stockValue =
            product.stock ??
            product.soLuong ??
            product.quantity ??
            product.tonKho;

        if (stockValue == null || stockValue === "") {
            return null;
        }

        return Number(stockValue);

    }


//       THAY ĐỔI SỐ LƯỢNG

    function changeQuantity(key, amount) {

        const cart = getCartData();

        const item = cart.find(
            item => getItemKey(item) === String(key)
        );

        if (!item) return;

        const newQuantity =
            Number(item.quantity || 1) + amount;


        /* NẾU SỐ LƯỢNG BẰNG 0 */

        if (newQuantity <= 0) {

            removeFromCart(key);

            return;

        }


        /* KIỂM TRA TỒN KHO */

        const stock = getProductStock(item.productId);

        if (stock !== null && newQuantity > stock) {

            alert("Số lượng vượt quá số sản phẩm còn trong kho.");

            return;

        }


        /* CẬP NHẬT */

        item.quantity = newQuantity;

        saveCartData(cart);

        renderCart();

    }


//       XÓA SẢN PHẨM

    function removeFromCart(key) {

        const cart = getCartData();

        const newCart = cart.filter(
            item => getItemKey(item) !== String(key)
        );

        saveCartData(newCart);

        renderCart();

    }


//       POPUP ĐẶT HÀNG

    const checkoutModal =
        document.getElementById("checkoutModal");

    const checkoutForm =
        document.getElementById("checkoutForm");

    const checkoutProducts =
        document.getElementById("checkoutProducts");

    const bankPaymentInfo =
        document.getElementById("bankPaymentInfo");


    /* MỞ POPUP */

    document.getElementById("checkoutBtn")
        .addEventListener("click", function () {

            const cart = getCartData();

            if (cart.length === 0) {

                alert("Giỏ hàng đang trống!");

                return;

            }

            if (!checkoutModal || !checkoutForm) {

                alert("Không tìm thấy popup đặt hàng trong HTML!");

                return;

            }

            renderCheckoutProducts();

            checkoutModal.classList.remove("hidden");

        });


    /* ĐÓNG POPUP */

    function closeCheckout() {

        if (checkoutModal) {
            checkoutModal.classList.add("hidden");
        }

    }

    document.getElementById("closeCheckoutModal")
        .addEventListener("click", closeCheckout);

    document.getElementById("cancelCheckout")
        .addEventListener("click", closeCheckout);


//       HIỂN THỊ SẢN PHẨM TRONG POPUP

    function renderCheckoutProducts() {

        const cart = getCartData();

        let total = 0;

        checkoutProducts.innerHTML = cart.map(item => {

            const quantity = Number(item.quantity || 0);

            const price = Number(item.price || 0);

            const itemTotal = quantity * price;

            total += itemTotal;

            return `
                <div class="flex gap-3 items-center border border-pink-100 rounded-xl p-3">

                    <img src="${escapeAttribute(getItemImage(item))}"
                         class="w-16 h-16 rounded-lg object-cover"
                         alt="${escapeAttribute(getItemName(item))}"
                         onerror="this.src='./assets/no-image.png'">

                    <div class="flex-1 min-w-0">

                        <p class="font-semibold text-sm">
                            ${escapeHTML(getItemName(item))}
                        </p>

                        <p class="text-sm text-gray-500">
                            Size: ${escapeHTML(item.size || "Mặc định")}
                        </p>

                        <p class="text-sm text-gray-500">
                            Số lượng: ${quantity}
                        </p>

                    </div>

                    <div class="font-semibold text-pink-500 text-sm">
                        ${formatPrice(itemTotal)}
                    </div>

                </div>
            `;

        }).join("");

        document.getElementById("checkoutOrderTotal")
            .textContent = formatPrice(total);

    }


//       PHƯƠNG THỨC THANH TOÁN

    document.querySelectorAll('input[name="paymentMethod"]')
        .forEach(radio => {

            radio.addEventListener("change", function () {

                if (this.value === "BANK") {

                    bankPaymentInfo.classList.remove("hidden");

                } else {

                    bankPaymentInfo.classList.add("hidden");

                }

            });

        });


  //     SAO CHÉP SỐ TÀI KHOẢN

    document.getElementById("copyBankInfo")
        .addEventListener("click", async function () {

            const account =
                document.getElementById("bankAccountNumber")
                    .textContent.trim();

            try {

                await navigator.clipboard.writeText(account);

                alert("Đã sao chép số tài khoản!");

            } catch (error) {

                alert("Không thể sao chép. Vui lòng sao chép thủ công.");

            }

        });


//       XÁC NHẬN ĐẶT HÀNG

    checkoutForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const cart = getCartData();

        if (cart.length === 0) {

            alert("Giỏ hàng đang trống!");

            closeCheckout();

            renderCart();

            return;

        }


        /* THÔNG TIN KHÁCH HÀNG */

        const customerName =
            document.getElementById("checkoutName").value.trim();

        const customerPhone =
            document.getElementById("checkoutPhone").value.trim();

        const customerAddress =
            document.getElementById("checkoutAddress").value.trim();

        const customerNote =
            document.getElementById("checkoutNote").value.trim();


        /* PHƯƠNG THỨC THANH TOÁN */

        const selectedPayment =
            document.querySelector('input[name="paymentMethod"]:checked');

        if (!selectedPayment) {

            alert("Vui lòng chọn phương thức thanh toán.");

            return;

        }

        const paymentMethod = selectedPayment.value;


        /* KIỂM TRA THÔNG TIN */

        if (!customerName || !customerPhone || !customerAddress) {

            alert("Vui lòng nhập đầy đủ thông tin khách hàng!");

            return;

        }

        if (!/^[0-9]{9,11}$/.test(customerPhone)) {

            alert("Số điện thoại không hợp lệ!");

            return;

        }


        /* TÍNH TỔNG ĐƠN */

        const total = cart.reduce(
            (sum, item) =>
                sum + Number(item.price || 0) * Number(item.quantity || 0),
            0
        );


        /* TẠO MÃ ĐƠN */

        const orderId = "TB" + Date.now();


        /* TẠO ĐƠN HÀNG */

        const order = {

            id: orderId,

            maDonHang: orderId,

            customerName: customerName,

            customerPhone: customerPhone,

            customerAddress: customerAddress,

            customerNote: customerNote,

            items: cart.map(item => ({
                ...item
            })),

            total: total,

            tongTien: total,

            paymentMethod: paymentMethod,

            paymentStatus:
                paymentMethod === "BANK"
                    ? "Chờ xác nhận thanh toán"
                    : "Chưa thanh toán",

            status: "Chờ xác nhận",

            orderDate: new Date().toISOString(),

            createdAt: new Date().toISOString()

        };


        /* ĐỌC ĐƠN HÀNG ĐÃ LƯU */

        let orders = [];

        try {

            orders = JSON.parse(
                localStorage.getItem(ORDER_KEY) || "[]"
            );

            if (!Array.isArray(orders)) {
                orders = [];
            }

        } catch (error) {

            orders = [];

        }


        /* LƯU ĐƠN */

        orders.unshift(order);

        localStorage.setItem(
            ORDER_KEY,
            JSON.stringify(orders)
        );


        /* LƯU ĐƠN GẦN NHẤT */

        localStorage.setItem(
            "trungBearLastOrder",
            JSON.stringify(order)
        );


        /* XÓA GIỎ HÀNG */

        saveCartData([]);


        /* ĐÓNG POPUP */

        closeCheckout();


        /* RESET FORM */

        checkoutForm.reset();

        bankPaymentInfo.classList.add("hidden");


        /* CẬP NHẬT GIAO DIỆN */

        renderCart();


        /* THÔNG BÁO */

        alert(
            "ĐẶT HÀNG THÀNH CÔNG!\n\n" +
            "Mã đơn hàng: " + orderId + "\n" +
            "Khách hàng: " + customerName + "\n" +
            "Số điện thoại: " + customerPhone + "\n" +
            "Tổng tiền: " + formatPrice(total) + "\n" +
            "Thanh toán: " +
            (paymentMethod === "COD"
                ? "Thanh toán khi nhận hàng"
                : "Chuyển khoản ngân hàng") +
            "\n\nĐơn hàng đã được lưu."
        );

    });


//       THEO DÕI GIỎ HÀNG TỪ TAB KHÁC

    window.addEventListener("storage", function (event) {

        if (event.key === CART_KEY) {

            renderCart();

        }

    });


//       KHỞI TẠO

    renderCart();

});
