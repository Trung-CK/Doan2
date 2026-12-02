
/* =========================================
   TRUNG BEAR - TRA CỨU ĐƠN HÀNG
   + HỦY ĐƠN HÀNG
========================================= */

const ORDER_STORAGE_KEY = "trungBearOrders";

let currentCancelIndex = null;


// =========================================
// LẤY ĐƠN HÀNG
// =========================================

function getOrders() {
    try {
        const data = JSON.parse(
            localStorage.getItem(ORDER_STORAGE_KEY) || "[]"
        );

        return Array.isArray(data) ? data : [];

    } catch (error) {
        console.error("Lỗi đọc đơn hàng:", error);
        return [];
    }
}


// =========================================
// CHUẨN HÓA
// =========================================

function normalizeText(value) {
    return String(value ?? "").trim();
}

function normalizePhone(phone) {
    return String(phone ?? "").replace(/\D/g, "");
}

function formatPrice(price) {
    return (Number(price) || 0).toLocaleString("vi-VN") + "đ";
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}


// =========================================
// LẤY THÔNG TIN ĐƠN
// =========================================

function getOrderPhone(order) {
    return normalizePhone(
        order.phone ||
        order.customerPhone ||
        order.sdt ||
        order.SoDienThoai ||
        order.customer?.phone ||
        order.customer?.SoDienThoai ||
        ""
    );
}

function getOrderItems(order) {

    let items =
        order.items ||
        order.products ||
        order.orderItems ||
        order.chiTiet ||
        order.details ||
        [];

    if (!Array.isArray(items)) {
        items = [];
    }

    if (items.length === 0 && order.productName) {
        items = [{
            name: order.productName,
            price: order.price,
            quantity: order.quantity,
            size: order.size,
            image: order.image
        }];
    }

    return items;
}

function getItemName(item) {
    return item.name ||
           item.productName ||
           item.tenSP ||
           item.TenSP ||
           item.title ||
           "Sản phẩm";
}

function getItemPrice(item) {
    return Number(
        item.price ??
        item.unitPrice ??
        item.donGia ??
        item.DonGia ??
        0
    );
}

function getItemQuantity(item) {
    return Number(
        item.quantity ??
        item.qty ??
        item.soLuong ??
        item.SoLuong ??
        1
    );
}

function getItemImage(item) {
    return item.image ||
           item.images?.[0] ||
           item.img ||
           item.imageUrl ||
           "";
}

function getOrderId(order, index) {
    return order.orderId ||
           order.id ||
           order.maDon ||
           order.MaDon ||
           order.code ||
           order.orderCode ||
           ("TB" + String(index + 1).padStart(4, "0"));
}

function getOrderDate(order) {
    return order.createdAt ||
           order.orderDate ||
           order.date ||
           order.ngayDat ||
           order.NgayDat ||
           order.createdDate ||
           "";
}

function getOrderStatus(order) {
    return order.status ||
           order.orderStatus ||
           order.trangThai ||
           order.TrangThai ||
           "Chờ xác nhận";
}

function getPaymentMethod(order) {
    return order.paymentMethod ||
           order.payment ||
           order.paymentType ||
           order.phuongThucThanhToan ||
           order.paymentMethodName ||
           "Chưa xác định";
}

function getOrderTotal(order, items) {

    const total =
        order.total ??
        order.totalAmount ??
        order.amount ??
        order.tongTien ??
        order.TongTien ??
        order.finalTotal;

    if (total !== undefined && total !== null) {
        return Number(total) || 0;
    }

    return items.reduce((sum, item) => {
        return sum +
            getItemPrice(item) *
            getItemQuantity(item);
    }, 0);
}

function getCustomerName(order) {
    return order.customerName ||
           order.name ||
           order.fullName ||
           order.tenKH ||
           order.TenKH ||
           order.customer?.name ||
           "Khách hàng";
}

function getCustomerAddress(order) {
    return order.address ||
           order.customerAddress ||
           order.diaChi ||
           order.DiaChi ||
           order.customer?.address ||
           "";
}

function getOrderNote(order) {
    return order.note ||
           order.customerNote ||
           order.ghiChu ||
           order.GhiChu ||
           "";
}


// =========================================
// MÀU TRẠNG THÁI
// =========================================

function getStatusStyle(status) {

    const s = String(status).toLowerCase();

    if (s.includes("hủy") || s.includes("cancel")) {
        return "bg-red-100 text-red-600";
    }

    if (
        s.includes("hoàn thành") ||
        s.includes("complete") ||
        s.includes("delivered")
    ) {
        return "bg-green-100 text-green-700";
    }

    if (
        s.includes("đang giao") ||
        s.includes("shipping")
    ) {
        return "bg-purple-100 text-purple-700";
    }

    if (
        s.includes("xác nhận") ||
        s.includes("confirm")
    ) {
        return "bg-blue-100 text-blue-700";
    }

    return "bg-yellow-100 text-yellow-700";
}


// =========================================
// KIỂM TRA ĐIỀU KIỆN HỦY
// =========================================

function canCancelOrder(status) {

    const s = String(status).toLowerCase().trim();

    if (s.includes("hủy") || s.includes("cancel")) {
        return false;
    }

    if (
        s.includes("hoàn thành") ||
        s.includes("complete") ||
        s.includes("delivered")
    ) {
        return false;
    }

    if (
        s.includes("đang giao") ||
        s.includes("shipping") ||
        s.includes("đã giao")
    ) {
        return false;
    }

    if (
        s.includes("chờ") ||
        s.includes("pending") ||
        s.includes("đã xác nhận") ||
        s.includes("confirmed") ||
        s.includes("confirm")
    ) {
        return true;
    }

    return false;
}


// =========================================
// THÔNG BÁO
// =========================================

function showMessage(message, type = "error") {

    const messageBox = document.getElementById("messageBox");

    messageBox.classList.remove("hidden");

    let classes = "";

    if (type === "error") {
        classes = "bg-red-50 border-red-200 text-red-600";
    } else {
        classes = "bg-green-50 border-green-200 text-green-700";
    }

    messageBox.innerHTML = `
        <div class="border rounded-xl p-4 ${classes}">
            ${escapeHTML(message)}
        </div>
    `;
}

function hideMessage() {
    document.getElementById("messageBox")
        .classList.add("hidden");
}


// =========================================
// HIỂN THỊ SẢN PHẨM TRONG ĐƠN
// =========================================

function renderOrderItems(items) {

    if (!items.length) {
        return `
            <p class="text-gray-500">
                Không có thông tin sản phẩm.
            </p>
        `;
    }

    return items.map(item => {

        const name = escapeHTML(getItemName(item));
        const price = getItemPrice(item);
        const quantity = getItemQuantity(item);
        const size = item.size || item.Size || "";
        const image = getItemImage(item);

        return `
            <div class="flex gap-4 py-4 border-b border-gray-100">

                <div class="w-[90px] h-[90px]
                            rounded-xl overflow-hidden
                            bg-pink-50 shrink-0">

                    ${
                        image
                        ? `
                            <img src="${escapeHTML(image)}"
                                 alt="${name}"
                                 class="w-full h-full object-cover"
                                 onerror="this.style.display='none'">
                          `
                        : `
                            <div class="w-full h-full
                                        flex items-center justify-center
                                        text-pink-300">
                                <span>Gấu bông</span>
                            </div>
                          `
                    }

                </div>

                <div class="flex-1 min-w-0">

                    <h4 class="font-semibold text-gray-800">
                        ${name}
                    </h4>

                    ${
                        size
                        ? `
                            <p class="text-sm text-gray-500 mt-1">
                                Size: ${escapeHTML(size)}
                            </p>
                          `
                        : ""
                    }

                    <p class="text-sm text-gray-500 mt-1">
                        Số lượng: ${quantity}
                    </p>

                    <p class="text-[#f58fa5] font-semibold mt-2">
                        ${formatPrice(price)}
                    </p>

                </div>

            </div>
        `;
    }).join("");
}


// =========================================
// THÔNG TIN HỦY ĐƠN
// =========================================

function renderCancellationInfo(order) {

    const reason =
        order.cancelReason ||
        order.cancellationReason ||
        order.lyDoHuy ||
        order.LyDoHuy ||
        "";

    const cancelledAt =
        order.cancelledAt ||
        order.cancelDate ||
        order.thoiGianHuy ||
        order.ThoiGianHuy ||
        "";

    if (!reason && !cancelledAt) {
        return "";
    }

    return `
        <div class="mt-5 p-4 bg-red-50
                    border border-red-100 rounded-xl">

            <p class="font-bold text-red-600 mb-2">
                <i class="fa-solid fa-circle-info mr-2"></i>
                Thông tin hủy đơn
            </p>

            ${
                reason
                ? `
                    <p class="text-gray-700 text-sm">
                        <span class="font-semibold">Lý do:</span>
                        ${escapeHTML(reason)}
                    </p>
                  `
                : ""
            }

            ${
                cancelledAt
                ? `
                    <p class="text-gray-700 text-sm mt-2">
                        <span class="font-semibold">Thời gian hủy:</span>
                        ${escapeHTML(cancelledAt)}
                    </p>
                  `
                : ""
            }

        </div>
    `;
}


// =========================================
// HIỂN THỊ ĐƠN HÀNG
// =========================================

function renderOrder(order, index) {

    const items = getOrderItems(order);
    const orderId = getOrderId(order, index);
    const status = getOrderStatus(order);
    const total = getOrderTotal(order, items);
    const customer = getCustomerName(order);
    const phone = getOrderPhone(order);
    const address = getCustomerAddress(order);
    const note = getOrderNote(order);
    const date = getOrderDate(order);
    const payment = getPaymentMethod(order);
    const statusStyle = getStatusStyle(status);
    const allowedToCancel = canCancelOrder(status);

    const cancelButton = allowedToCancel
        ? `
            <div class="mt-6 pt-5 border-t border-gray-100">

                <div class="flex flex-col sm:flex-row
                            justify-between items-center gap-4">

                    <p class="text-sm text-gray-500">
                        Bạn có thể hủy đơn nếu chưa được chuyển sang giao hàng.
                    </p>

                    <button
                        type="button"
                        onclick="openCancelModal(${index})"
                        class="px-5 py-3 rounded-xl
                               bg-red-50 text-red-600
                               border border-red-200
                               font-semibold
                               hover:bg-red-100 transition">

                        <i class="fa-solid fa-ban mr-2"></i>
                        Hủy đơn hàng

                    </button>

                </div>

            </div>
          `
        : `
            <div class="mt-6 pt-5 border-t border-gray-100">

                <p class="text-sm text-gray-500">

                    ${
                        String(status).toLowerCase().includes("hủy")
                        || String(status).toLowerCase().includes("cancel")
                        ? `
                            <i class="fa-solid fa-circle-xmark
                                      text-red-500 mr-2"></i>
                            Đơn hàng này đã được hủy.
                          `
                        : `
                            Đơn hàng hiện tại không thể hủy trực tiếp.
                          `
                    }

                </p>

            </div>
          `;

    return `
        <article class="bg-white rounded-2xl
                        border border-pink-100
                        shadow-sm overflow-hidden">

            <!-- HEADER ĐƠN -->
            <div class="bg-[#fff3f6] p-5
                        flex flex-wrap items-center
                        justify-between gap-4">

                <div>

                    <p class="text-sm text-gray-500">
                        Mã đơn hàng
                    </p>

                    <h3 class="text-xl font-bold text-gray-800 mt-1">
                        ${escapeHTML(orderId)}
                    </h3>

                </div>

                <span class="px-4 py-2 rounded-full
                             font-semibold text-sm
                             ${statusStyle}">

                    ${escapeHTML(status)}

                </span>

            </div>

            <!-- NỘI DUNG -->
            <div class="p-5 md:p-6">

                <!-- THÔNG TIN -->
                <div class="grid grid-cols-1
                            md:grid-cols-2 gap-5 mb-6">

                    <div>
                        <p class="text-sm text-gray-500">
                            Ngày đặt hàng
                        </p>

                        <p class="font-medium text-gray-800 mt-1">
                            ${escapeHTML(date || "Chưa có thông tin")}
                        </p>
                    </div>

                    <div>
                        <p class="text-sm text-gray-500">
                            Phương thức thanh toán
                        </p>

                        <p class="font-medium text-gray-800 mt-1">
                            ${escapeHTML(payment)}
                        </p>
                    </div>

                    <div>
                        <p class="text-sm text-gray-500">
                            Người nhận
                        </p>

                        <p class="font-medium text-gray-800 mt-1">
                            ${escapeHTML(customer)}
                        </p>
                    </div>

                    <div>
                        <p class="text-sm text-gray-500">
                            Số điện thoại
                        </p>

                        <p class="font-medium text-gray-800 mt-1">
                            ${escapeHTML(phone)}
                        </p>
                    </div>

                    <div class="md:col-span-2">
                        <p class="text-sm text-gray-500">
                            Địa chỉ nhận hàng
                        </p>

                        <p class="font-medium text-gray-800 mt-1">
                            ${escapeHTML(address || "Chưa có thông tin")}
                        </p>
                    </div>

                </div>

                <!-- SẢN PHẨM -->
                <div class="border-t border-gray-100 pt-5">

                    <h4 class="font-bold text-gray-800 mb-2">
                        Sản phẩm trong đơn
                    </h4>

                    ${renderOrderItems(items)}

                </div>

                <!-- GHI CHÚ -->
                ${
                    note
                    ? `
                        <div class="mt-5">
                            <p class="text-sm text-gray-500">
                                Ghi chú
                            </p>

                            <p class="text-gray-700 mt-1">
                                ${escapeHTML(note)}
                            </p>
                        </div>
                      `
                    : ""
                }

                <!-- THÔNG TIN HỦY -->
                ${renderCancellationInfo(order)}

                <!-- TỔNG TIỀN -->
                <div class="mt-6 pt-5
                            border-t border-gray-100
                            flex justify-between items-center
                            gap-4 flex-wrap">

                    <span class="text-gray-600 font-medium">
                        Tổng tiền đơn hàng
                    </span>

                    <span class="text-2xl font-bold text-[#f58fa5]">
                        ${formatPrice(total)}
                    </span>

                </div>

                <!-- HỦY ĐƠN -->
                ${cancelButton}

            </div>

        </article>
    `;
}


// =========================================
// TRA CỨU ĐƠN HÀNG
// =========================================

function lookupOrders(phoneInput) {

    hideMessage();

    const phone = normalizePhone(phoneInput);

    if (!phone) {
        showMessage("Vui lòng nhập số điện thoại để tra cứu.");
        return;
    }

    if (phone.length < 9 || phone.length > 15) {
        showMessage("Số điện thoại không hợp lệ. Vui lòng kiểm tra lại.");
        return;
    }

    const orders = getOrders();

    const result = orders
        .map((order, originalIndex) => ({
            order,
            originalIndex
        }))
        .filter(item => getOrderPhone(item.order) === phone);

    const resultSection = document.getElementById("resultSection");
    const orderList = document.getElementById("orderList");
    const resultDescription = document.getElementById("resultDescription");

    resultSection.classList.remove("hidden");

    if (result.length === 0) {

        orderList.innerHTML = "";
        resultDescription.textContent = "";

        showMessage(
            "Không tìm thấy đơn hàng nào với số điện thoại này. " +
            "Vui lòng kiểm tra lại số điện thoại.",
            "error"
        );

        resultSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        return;
    }

    resultDescription.textContent =
        "Tìm thấy " + result.length +
        " đơn hàng với số điện thoại đã nhập.";

    const sortedOrders = result.slice().reverse();

    orderList.innerHTML = sortedOrders.map(item => {
        return renderOrder(item.order, item.originalIndex);
    }).join("");

    resultSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// =========================================
// MỞ POPUP HỦY
// =========================================

function openCancelModal(index) {

    const orders = getOrders();
    const order = orders[index];

    if (!order) {
        showMessage("Không tìm thấy đơn hàng.", "error");
        return;
    }

    const status = getOrderStatus(order);

    if (!canCancelOrder(status)) {
        showMessage("Đơn hàng này không đủ điều kiện để hủy.", "error");
        return;
    }

    currentCancelIndex = index;

    document.getElementById("cancelOrderId").textContent =
        getOrderId(order, index);

    document.getElementById("cancelReason").value = "";
    document.getElementById("otherReason").value = "";

    document.getElementById("otherReasonBox")
        .classList.add("hidden");

    document.getElementById("cancelModal")
        .classList.remove("hidden");

    document.body.style.overflow = "hidden";
}


// =========================================
// ĐÓNG POPUP
// =========================================

function closeCancelModal() {

    document.getElementById("cancelModal")
        .classList.add("hidden");

    document.body.style.overflow = "";

    currentCancelIndex = null;
}


// =========================================
// XÁC NHẬN HỦY
// =========================================

function confirmCancelOrder() {

    if (currentCancelIndex === null) {
        return;
    }

    const reasonSelect =
        document.getElementById("cancelReason").value;

    if (!reasonSelect) {
        alert("Vui lòng chọn lý do hủy đơn hàng.");
        return;
    }

    let reason = reasonSelect;

    if (reasonSelect === "Khác") {

        reason = normalizeText(
            document.getElementById("otherReason").value
        );

        if (!reason) {
            alert("Vui lòng nhập lý do hủy đơn hàng.");
            return;
        }
    }

    const orders = getOrders();
    const index = currentCancelIndex;
    const order = orders[index];

    if (!order) {

        closeCancelModal();

        showMessage("Không tìm thấy đơn hàng.", "error");

        return;
    }

    if (!canCancelOrder(getOrderStatus(order))) {

        closeCancelModal();

        showMessage(
            "Trạng thái đơn hàng đã thay đổi. Không thể hủy.",
            "error"
        );

        return;
    }

    // Xác định trường trạng thái
    let statusField = "status";

    if (Object.hasOwn(order, "status")) {
        statusField = "status";
    } else if (Object.hasOwn(order, "orderStatus")) {
        statusField = "orderStatus";
    } else if (Object.hasOwn(order, "trangThai")) {
        statusField = "trangThai";
    } else if (Object.hasOwn(order, "TrangThai")) {
        statusField = "TrangThai";
    }

    // Cập nhật trạng thái
    order[statusField] = "Đã hủy";

    // Lưu lý do
    order.cancelReason = reason;

    // Lưu thời gian
    order.cancelledAt = new Date().toLocaleString("vi-VN");

    // Lưu dữ liệu
    try {

        localStorage.setItem(
            ORDER_STORAGE_KEY,
            JSON.stringify(orders)
        );

    } catch (error) {

        console.error("Lỗi lưu đơn hàng:", error);

        closeCancelModal();

        showMessage(
            "Không thể lưu trạng thái hủy. Vui lòng thử lại.",
            "error"
        );

        return;
    }

    closeCancelModal();

    // Tra cứu lại
    const phone = document.getElementById("phoneInput").value;

    lookupOrders(phone);

    showMessage(
        "Hủy đơn hàng thành công! Đơn hàng của bạn đã được cập nhật trạng thái.",
        "success"
    );
}


// =========================================
// LOAD HEADER VÀ FOOTER
// =========================================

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
}


// =========================================
// KHỞI ĐỘNG
// =========================================

document.addEventListener("DOMContentLoaded", async function () {

    await loadSharedLayout();

    // Tra cứu
    document.getElementById("lookupForm")
        .addEventListener("submit", function (event) {

            event.preventDefault();

            const phone = document.getElementById("phoneInput").value;

            lookupOrders(phone);

        });

    // Hiện / ẩn lý do khác
    document.getElementById("cancelReason")
        .addEventListener("change", function () {

            const otherBox =
                document.getElementById("otherReasonBox");

            if (this.value === "Khác") {
                otherBox.classList.remove("hidden");
            } else {
                otherBox.classList.add("hidden");
            }

        });

    // Đóng popup
    document.getElementById("cancelModalCloseBtn")
        .addEventListener("click", closeCancelModal);

    // Xác nhận hủy
    document.getElementById("confirmCancelBtn")
        .addEventListener("click", confirmCancelOrder);

    // Bấm bên ngoài popup
    document.getElementById("cancelModal")
        .addEventListener("click", function (event) {

            if (event.target === this) {
                closeCancelModal();
            }

        });

    // ESC
    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {
            closeCancelModal();
        }

    });

});
