/* TRUNG BEAR - ADMIN */

const STORAGE_KEY = "trungBearAdminProducts";
const ORDER_STORAGE_KEY = "trungBearOrders";
const CATEGORY_STORAGE_KEY = "trungBearAdminCategories";

let adminProducts = [];
let adminCategories = [];

const CATEGORY_FOLDERS = {
    "Gấu Teddy": "gauteddy",
    "Thú bông": "thubong",
    "Hoạt hình": "gauhoathinh",
    "Gối bông": "goibong",
    "Phụ kiện": "phukien"
};

const DEFAULT_CATEGORIES = [
    { id: "gauteddy", name: "Gấu Teddy", code: "gauteddy" },
    { id: "thubong", name: "Thú bông", code: "thubong" },
    { id: "gauhoathinh", name: "Hoạt hình", code: "gauhoathinh" },
    { id: "goibong", name: "Gối bông", code: "goibong" },
    { id: "phukien", name: "Phụ kiện", code: "phukien" }
];

const ORDER_STATUS_LIST = [
    "Chờ xác nhận",
    "Đã xác nhận",
    "Đang giao",
    "Hoàn thành",
    "Đã hủy"
];

/* TIỆN ÍCH */

function formatMoney(value) {
    return Number(value || 0).toLocaleString("vi-VN") + "đ";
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

function createCategoryCode(name) {
    return String(name)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

/* SẢN PHẨM */

function getOriginalProducts() {
    return window.products || {};
}

function normalizeImagePath(image, category = "") {
    if (!image) return "";

    let path = String(image).trim().replace(/\\/g, "/");

    path = path.replace(/assets\.\//g, "assets/");
    path = path.replace(/^(\.\.\/)+/, "");
    path = path.replace(/^\.\/+/, "");

    if (!path.includes("/")) {
        const folder = CATEGORY_FOLDERS[category] || "thubong";
        path = `assets/${folder}/${path}`;
    }

    if (!path.startsWith("assets/")) {
        path = `assets/${path}`;
    }

    return "./" + path;
}
function getAdminImagePath(image) {
    const path = normalizeImagePath(image);
    return path ? "../" + path.replace(/^\.\//, "") : "";
}

function normalizeProduct(p, index = 0) {
    const category = p.category || "Thú bông";
    const images = Array.isArray(p.images) ? p.images : (p.image ? [p.image] : []);
    const firstImage = p.image || images[0] || "";
    const normalizedImage = normalizeImagePath(firstImage, category);

    return {
        ...p,
        id: String(p.id ?? index + 1),
        name: p.name ?? "Sản phẩm chưa có tên",
        category,
        price: Number(p.price ?? 0),
        oldPrice: Number(p.oldPrice ?? 0),
        stock: Number(p.stock ?? p.quantity ?? 0),
        image: normalizedImage,
        images: normalizedImage ? [normalizedImage, ...images.slice(1)] : [],
        description: p.description ?? "",
        discount: p.discount ?? null,
        sizes: p.sizes ?? [],
        info: p.info ?? {},
        rating: Number(p.rating ?? 5),
        reviews: Number(p.reviews ?? 0),
        bestSeller: p.bestSeller === true
    };
}

function getInitialProducts() {
    return Object.values(getOriginalProducts()).map((p, index) =>
        normalizeProduct(p, index)
    );
}

function loadProducts() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved !== null) {
            const parsed = JSON.parse(saved);
            adminProducts = Array.isArray(parsed)
                ? parsed.map((p, index) => normalizeProduct(p, index))
                : getInitialProducts();
        } else {
            adminProducts = getInitialProducts();
            saveProducts();
        }
    } catch (error) {
        console.error("Lỗi tải sản phẩm:", error);
        adminProducts = getInitialProducts();
    }

    renderProducts();
    updateTotalProducts();
    updateDashboardStats();
}

function saveProducts() {
    adminProducts = adminProducts.map((p, index) =>
        normalizeProduct(p, index)
    );

    localStorage.setItem(STORAGE_KEY, JSON.stringify(adminProducts));
    updateTotalProducts();
    updateDashboardStats();
}

function updateTotalProducts() {
    const element = document.getElementById("totalProducts");
    if (element) element.textContent = adminProducts.length;
}

function toggleBestSeller(encodedId, checked) {
    const id = decodeURIComponent(encodedId);
    const product = adminProducts.find(p => String(p.id) === String(id));

    if (!product) return;

    product.bestSeller = checked;
    saveProducts();
    renderProducts();
}

/* HIỂN THỊ SẢN PHẨM */

function renderProducts() {
    const tbody = document.getElementById("productTableBody");
    if (!tbody) return;

    const search = (document.getElementById("productSearch")?.value || "")
        .trim().toLowerCase();

    const categoryFilter =
        document.getElementById("productCategoryFilter")?.value || "";

    const filtered = adminProducts.filter(p =>
        String(p.name).toLowerCase().includes(search) &&
        (!categoryFilter || p.category === categoryFilter)
    );

    tbody.innerHTML = filtered.map(p => {
        const image = getAdminImagePath(p.image);

        return `
        <tr class="hover:bg-gray-50 transition">
            <td class="px-5 py-4">
                <div class="flex items-center gap-3 min-w-[220px]">
                    ${image ? `
                        <img src="${escapeHTML(image)}"
                            alt="${escapeHTML(p.name)}"
                            class="w-14 h-14 object-cover rounded-xl border border-gray-100"
                            onerror="this.style.display='none'">
                    ` : `
                        <div class="w-14 h-14 bg-gray-100 rounded-xl flex items-center justify-center">
                            🧸
                        </div>
                    `}
                    <div>
                        <p class="font-medium text-gray-800">${escapeHTML(p.name)}</p>
                        <p class="text-xs text-gray-400 mt-1">ID: ${escapeHTML(p.id)}</p>
                    </div>
                </div>
            </td>

            <td class="px-5 py-4 text-gray-600">${escapeHTML(p.category)}</td>

            <td class="px-5 py-4">
                <div class="font-medium text-gray-800">${formatMoney(p.price)}</div>
                ${p.oldPrice > p.price ? `
                    <div class="text-xs text-gray-400 line-through mt-1">
                        ${formatMoney(p.oldPrice)}
                    </div>
                ` : ""}
            </td>

            <td class="px-5 py-4">
                <span class="${p.stock <= 5 ? "text-red-600 bg-red-50" : "text-green-600 bg-green-50"}
                    px-3 py-1 rounded-full text-xs font-medium">
                    ${p.stock} sản phẩm
                </span>
            </td>

            <td class="px-5 py-4 text-center">
                <input type="checkbox" ${p.bestSeller ? "checked" : ""}
                    onchange="toggleBestSeller('${encodeURIComponent(p.id)}',this.checked)"
                    class="w-5 h-5 accent-pink-500 cursor-pointer">
            </td>

            <td class="px-5 py-4">
                <div class="flex items-center justify-center gap-2">
                    <button onclick="editProduct('${encodeURIComponent(p.id)}')"
                        class="px-3 py-2 rounded-lg border hover:bg-pink-50 hover:text-pink-600">
                        Sửa
                    </button>
                    <button onclick="deleteProduct('${encodeURIComponent(p.id)}')"
                        class="px-3 py-2 rounded-lg border hover:bg-red-50 hover:text-red-600">
                        Xóa
                    </button>
                </div>
            </td>
        </tr>`;
    }).join("");

    document.getElementById("productEmpty")
        ?.classList.toggle("hidden", filtered.length > 0);

    renderCategoryFilter();
    updateTotalProducts();
}

function renderCategoryFilter() {
    const select = document.getElementById("productCategoryFilter");
    if (!select) return;

    const currentValue = select.value;

    const categories = adminCategories.length
        ? adminCategories.map(c => c.name)
        : [...new Set(adminProducts.map(p => p.category).filter(Boolean))];

    select.innerHTML = `
        <option value="">Tất cả danh mục</option>
        ${categories.map(category => `
            <option value="${escapeHTML(category)}">${escapeHTML(category)}</option>
        `).join("")}
    `;

    if (categories.includes(currentValue)) select.value = currentValue;
}

/* MODAL SẢN PHẨM */

function openProductModal() {
    const form = document.getElementById("productForm");
    if (!form) return;

    form.reset();
    document.getElementById("editProductId").value = "";
    document.getElementById("productModalTitle").textContent = "Thêm sản phẩm";
    document.getElementById("productModal")?.classList.remove("hidden");
}

function closeProductModal() {
    document.getElementById("productModal")?.classList.add("hidden");
}

function editProduct(encodedId) {
    const id = decodeURIComponent(encodedId);
    const p = adminProducts.find(item => String(item.id) === String(id));

    if (!p) return;

    document.getElementById("editProductId").value = p.id;
    document.getElementById("productName").value = p.name;
    document.getElementById("productCategory").value = p.category;
    document.getElementById("productPrice").value = p.price;
    document.getElementById("productOldPrice").value = p.oldPrice || "";
    document.getElementById("productStock").value = p.stock;
    document.getElementById("productImage").value =
        p.image ? p.image.replace(/^\.\//, "") : "";
    document.getElementById("productDescription").value = p.description || "";

    const bestSellerInput = document.getElementById("productBestSeller");
    if (bestSellerInput) bestSellerInput.checked = p.bestSeller === true;

    document.getElementById("productModalTitle").textContent = "Cập nhật sản phẩm";
    document.getElementById("productModal")?.classList.remove("hidden");
}

function deleteProduct(encodedId) {
    const id = decodeURIComponent(encodedId);
    const p = adminProducts.find(item => String(item.id) === String(id));

    if (!p) return;
    if (!confirm(`Bạn có chắc muốn xóa "${p.name}"?`)) return;

    adminProducts = adminProducts.filter(item => String(item.id) !== String(id));

    saveProducts();
    renderProducts();
    renderAdminCategories();
    renderAdminStatistics();

    alert("Đã xóa sản phẩm!");
}

function setupProductForm() {
    const form = document.getElementById("productForm");
    if (!form || form.dataset.initialized === "true") return;

    form.dataset.initialized = "true";

    form.addEventListener("submit", function(e) {
        e.preventDefault();

        const id = document.getElementById("editProductId").value;
        const name = document.getElementById("productName").value.trim();
        const category = document.getElementById("productCategory").value;
        const price = Number(document.getElementById("productPrice").value);
        const oldPrice = Number(document.getElementById("productOldPrice").value || 0);
        const stock = Number(document.getElementById("productStock").value);
        const imageInput = document.getElementById("productImage").value.trim();
        const description = document.getElementById("productDescription").value.trim();
        const bestSellerInput = document.getElementById("productBestSeller");

        const bestSeller = bestSellerInput ? bestSellerInput.checked : false;

        if (!name || !category) {
            alert("Vui lòng nhập tên và chọn danh mục.");
            return;
        }

        if (!Number.isFinite(price) || !Number.isFinite(oldPrice) ||
            !Number.isFinite(stock) || price < 0 || oldPrice < 0 || stock < 0) {
            alert("Vui lòng kiểm tra giá và số lượng.");
            return;
        }

        const image = normalizeImagePath(imageInput, category);
        const oldProduct = id
            ? adminProducts.find(p => String(p.id) === String(id))
            : null;

        const newProduct = {
            ...(oldProduct || {}),
            id: id ? String(id) : String(Date.now()),
            name, category, price, oldPrice, stock, image,
            images: image ? [image] : [],
            description,
            discount: oldProduct?.discount ?? null,
            sizes: oldProduct?.sizes ?? [],
            info: oldProduct?.info ?? {},
            rating: oldProduct?.rating ?? 5,
            reviews: oldProduct?.reviews ?? 0,
            bestSeller
        };

        if (id) {
            const index = adminProducts.findIndex(p => String(p.id) === String(id));
            if (index !== -1) adminProducts[index] = newProduct;
        } else {
            adminProducts.unshift(newProduct);
        }

        saveProducts();
        renderProducts();
        renderAdminCategories();
        renderAdminStatistics();
        closeProductModal();

        alert(id ? "Cập nhật sản phẩm thành công!" : "Thêm sản phẩm thành công!");
    });
}

function setupSearch() {
    const search = document.getElementById("productSearch");
    const filter = document.getElementById("productCategoryFilter");

    if (search && search.dataset.initialized !== "true") {
        search.dataset.initialized = "true";
        search.addEventListener("input", renderProducts);
    }

    if (filter && filter.dataset.initialized !== "true") {
        filter.dataset.initialized = "true";
        filter.addEventListener("change", renderProducts);
    }
}

function setupImagePathSuggestion() {
    const categoryInput = document.getElementById("productCategory");
    const imageInput = document.getElementById("productImage");

    if (!categoryInput || !imageInput ||
        categoryInput.dataset.initialized === "true") return;

    categoryInput.dataset.initialized = "true";

    categoryInput.addEventListener("change", function() {
        const folder = CATEGORY_FOLDERS[this.value] || "thubong";
        imageInput.placeholder = `Ví dụ: ten-anh.jpg (assets/${folder}/)`;
    });
}
/* ĐƠN HÀNG */

function getAdminOrders() {
    try {
        const data = JSON.parse(localStorage.getItem(ORDER_STORAGE_KEY) || "[]");
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function getAdminOrderId(order) {
    return String(order.id ?? order.orderId ?? order.maDonHang ?? "");
}

function getAdminOrderCustomer(order) {
    return order.customerName ?? order.name ?? "Chưa có tên";
}

function getAdminOrderPhone(order) {
    return order.phone ?? order.customerPhone ?? "";
}

function getAdminOrderStatus(order) {
    return order.status ?? "Chờ xác nhận";
}

function getAdminOrderDate(order) {
    return order.createdAt ?? order.orderDate ?? order.date ?? "";
}

function getAdminOrderTotal(order) {
    if (order.total != null) return Number(order.total) || 0;
    if (order.totalAmount != null) return Number(order.totalAmount) || 0;

    if (Array.isArray(order.items)) {
        return order.items.reduce((sum, item) =>
            sum + Number(item.price || 0) * Number(item.quantity || 1), 0
        );
    }

    return Number(order.price || 0) * Number(order.quantity || 1);
}

function getAdminOrderItems(order) {
    if (Array.isArray(order.items)) return order.items;

    if (order.productName || order.name) {
        return [{
            productId: order.productId ?? order.idProduct,
            name: order.productName ?? order.name,
            image: order.image ?? order.productImage ?? "",
            price: order.price ?? 0,
            quantity: order.quantity ?? 1,
            size: order.size ?? ""
        }];
    }

    return [];
}

function getAdminStatusColor(status) {
    const colors = {
        "Chờ xác nhận": "bg-yellow-100 text-yellow-700",
        "Đã xác nhận": "bg-indigo-100 text-indigo-700",
        "Đang giao": "bg-blue-100 text-blue-700",
        "Hoàn thành": "bg-green-100 text-green-700",
        "Đã hủy": "bg-red-100 text-red-700"
    };

    return colors[status] || "bg-gray-100 text-gray-600";
}

function renderAdminOrders() {
    const tbody = document.getElementById("orderTableBody");
    const empty = document.getElementById("orderEmpty");
    if (!tbody) return;

    const orders = getAdminOrders();
    const search = (document.getElementById("orderSearch")?.value || "")
        .trim().toLowerCase();
    const filterStatus = document.getElementById("orderStatusFilter")?.value || "";

    const total = document.getElementById("orderStatTotal");
    const pending = document.getElementById("orderStatPending");
    const shipping = document.getElementById("orderStatShipping");
    const completed = document.getElementById("orderStatCompleted");

    if (total) total.textContent = orders.length;
    if (pending) pending.textContent = orders.filter(o => getAdminOrderStatus(o) === "Chờ xác nhận").length;
    if (shipping) shipping.textContent = orders.filter(o => getAdminOrderStatus(o) === "Đang giao").length;
    if (completed) completed.textContent = orders.filter(o => getAdminOrderStatus(o) === "Hoàn thành").length;

    const filtered = orders.filter(order => {
        const id = getAdminOrderId(order).toLowerCase();
        const customer = String(getAdminOrderCustomer(order)).toLowerCase();
        const phone = String(getAdminOrderPhone(order)).toLowerCase();
        const status = getAdminOrderStatus(order);

        return (id.includes(search) || customer.includes(search) || phone.includes(search)) &&
            (!filterStatus || status === filterStatus);
    });

    filtered.sort((a, b) =>
        (new Date(getAdminOrderDate(b)).getTime() || 0) -
        (new Date(getAdminOrderDate(a)).getTime() || 0)
    );

    tbody.innerHTML = "";

    if (!filtered.length) {
        empty?.classList.remove("hidden");
        return;
    }

    empty?.classList.add("hidden");

    filtered.forEach(order => {
        const id = getAdminOrderId(order);
        const status = getAdminOrderStatus(order);
        const tr = document.createElement("tr");

        tr.className = "hover:bg-pink-50 transition";

        tr.innerHTML = `
            <td class="px-5 py-4 font-semibold text-pink-600">${escapeHTML(id)}</td>
            <td class="px-5 py-4">${escapeHTML(getAdminOrderCustomer(order))}</td>
            <td class="px-5 py-4">${escapeHTML(getAdminOrderPhone(order))}</td>
            <td class="px-5 py-4">
                ${escapeHTML(getAdminOrderDate(order) ?
                    new Date(getAdminOrderDate(order)).toLocaleString("vi-VN") : "Chưa có ngày")}
            </td>
            <td class="px-5 py-4 font-semibold">${formatMoney(getAdminOrderTotal(order))}</td>
            <td class="px-5 py-4">
                <span class="px-3 py-1 rounded-full text-xs font-medium ${getAdminStatusColor(status)}">
                    ${escapeHTML(status)}
                </span>
            </td>
            <td class="px-5 py-4 text-center">
                <button onclick="viewAdminOrder('${encodeURIComponent(id)}')"
                    class="px-3 py-2 rounded-lg bg-pink-100 text-pink-600 hover:bg-pink-200">
                    Chi tiết
                </button>
            </td>
        `;

        tbody.appendChild(tr);
    });
}

/* CHI TIẾT ĐƠN */

function viewAdminOrder(encodedId) {
    const id = decodeURIComponent(encodedId);
    const order = getAdminOrders().find(o => getAdminOrderId(o) === id);

    if (!order) {
        alert("Không tìm thấy đơn hàng!");
        return;
    }

    const content = document.getElementById("orderDetailContent");
    if (!content) return;

    const items = getAdminOrderItems(order);
    const status = getAdminOrderStatus(order);
    const locked = status === "Hoàn thành" || status === "Đã hủy";

    const address = order.address ?? order.customerAddress ?? "Chưa có địa chỉ";
    const note = order.note ?? order.customerNote ?? "Không có";
    const payment = order.paymentMethod ?? "Chưa xác định";
    const paymentStatus = order.paymentStatus ?? "Chưa xác định";

    const itemHTML = items.map(item => {
        const name = item.name ?? item.productName ?? "Sản phẩm";
        const image = item.image ?? item.productImage ?? "";
        const price = Number(item.price) || 0;
        const quantity = Number(item.quantity ?? item.qty) || 1;
        const size = item.size ?? "";

        return `
            <div class="flex items-center gap-4 py-4 border-b">
                ${image ? `
                    <img src="${escapeHTML(image)}"
                        class="w-16 h-16 object-cover rounded-xl"
                        onerror="this.style.display='none'">
                ` : `
                    <div class="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center">🧸</div>
                `}
                <div class="flex-1">
                    <p class="font-medium">${escapeHTML(name)}</p>
                    ${size ? `<p class="text-sm text-gray-500">Size: ${escapeHTML(size)}</p>` : ""}
                    <p class="text-sm text-gray-500">${formatMoney(price)} × ${quantity}</p>
                </div>
                <p class="font-semibold text-pink-600">${formatMoney(price * quantity)}</p>
            </div>
        `;
    }).join("");

    content.innerHTML = `
        <div class="space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="bg-gray-50 rounded-xl p-4">
                    <p class="text-sm text-gray-500">Mã đơn</p>
                    <p class="font-bold text-pink-600 mt-1">${escapeHTML(id)}</p>
                </div>
                <div class="bg-gray-50 rounded-xl p-4">
                    <p class="text-sm text-gray-500">Ngày đặt</p>
                    <p class="font-medium mt-1">
                        ${escapeHTML(getAdminOrderDate(order) ?
                            new Date(getAdminOrderDate(order)).toLocaleString("vi-VN") : "Chưa có ngày")}
                    </p>
                </div>
            </div>

            <div>
                <h4 class="font-bold text-lg mb-3">Thông tin khách hàng</h4>
                <div class="space-y-2 text-sm">
                    <p><strong>Họ tên:</strong> ${escapeHTML(getAdminOrderCustomer(order))}</p>
                    <p><strong>Điện thoại:</strong> ${escapeHTML(getAdminOrderPhone(order))}</p>
                    <p><strong>Địa chỉ:</strong> ${escapeHTML(address)}</p>
                    <p><strong>Ghi chú:</strong> ${escapeHTML(note)}</p>
                </div>
            </div>

            <div>
                <h4 class="font-bold text-lg mb-3">Sản phẩm</h4>
                ${itemHTML || "Không có sản phẩm"}
            </div>

            <div class="bg-gray-50 rounded-xl p-5 space-y-3">
                <div class="flex justify-between gap-3">
                    <span>Thanh toán</span>
                    <span class="font-medium">${escapeHTML(payment)}</span>
                </div>
                <div class="flex justify-between gap-3">
                    <span>Trạng thái thanh toán</span>
                    <span class="font-medium text-right">${escapeHTML(paymentStatus)}</span>
                </div>
                <div class="flex justify-between border-t pt-3 text-lg">
                    <strong>Tổng tiền</strong>
                    <strong class="text-pink-600">${formatMoney(getAdminOrderTotal(order))}</strong>
                </div>
            </div>

            <div>
                <label class="font-semibold block mb-2">Trạng thái đơn hàng</label>
                <select id="adminOrderStatus" ${locked ? "disabled" : ""}
                    class="w-full px-4 py-3 border rounded-xl">
                    ${ORDER_STATUS_LIST.map(s => `
                        <option value="${escapeHTML(s)}" ${s === status ? "selected" : ""}
                            ${s === "Đã hủy" ? "disabled" : ""}>
                            ${escapeHTML(s)}
                        </option>
                    `).join("")}
                </select>
            </div>

            <div class="flex flex-wrap justify-end gap-3">
                ${locked ? "" : `
                    <button onclick="updateAdminOrder('${encodeURIComponent(id)}')"
                        class="px-5 py-3 rounded-xl bg-pink-600 hover:bg-pink-700 text-white">
                        Cập nhật
                    </button>
                    <button onclick="cancelAdminOrder('${encodeURIComponent(id)}')"
                        class="px-5 py-3 rounded-xl bg-red-100 hover:bg-red-200 text-red-600">
                        Hủy đơn
                    </button>
                `}
                <button onclick="closeAdminOrderModal()"
                    class="px-5 py-3 rounded-xl bg-gray-100 hover:bg-gray-200">
                    Đóng
                </button>
            </div>
        </div>
    `;

    document.getElementById("orderDetailModal")?.classList.remove("hidden");
}
/* TRỪ KHO */

function deductOrderStock(order) {
    if (order.stockDeducted === true) return true;

    let products;

    try {
        products = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
        alert("Không đọc được dữ liệu sản phẩm!");
        return false;
    }

    if (!Array.isArray(products)) {
        alert("Dữ liệu sản phẩm không hợp lệ!");
        return false;
    }

    const items = getAdminOrderItems(order);

    if (!items.length) {
        alert("Đơn hàng không có sản phẩm!");
        return false;
    }

    // Gom các sản phẩm trùng nhau
    const grouped = new Map();

    for (const item of items) {
        const itemId = item.productId ?? item.idProduct;
        const itemName = item.name ?? item.productName;
        const quantity = Number(item.quantity ?? item.qty ?? 1);

        if (!Number.isInteger(quantity) || quantity <= 0) {
            alert("Số lượng sản phẩm không hợp lệ!");
            return false;
        }

        let product = itemId != null
            ? products.find(p => String(p.id) === String(itemId))
            : null;

        if (!product && itemName) {
            product = products.find(p => p.name === itemName);
        }

        if (!product) {
            alert(`Không tìm thấy sản phẩm: ${itemName || itemId}`);
            return false;
        }

        if (!grouped.has(String(product.id))) {
            grouped.set(String(product.id), {
                product,
                quantity: 0
            });
        }

        grouped.get(String(product.id)).quantity += quantity;
    }

    // Kiểm tra toàn bộ tồn kho
    for (const { product, quantity } of grouped.values()) {
        if (Number(product.stock || 0) < quantity) {
            alert(
                `Sản phẩm "${product.name}" không đủ tồn kho!\n` +
                `Tồn kho: ${product.stock}\n` +
                `Số lượng đặt: ${quantity}`
            );
            return false;
        }
    }

    // Trừ kho
    for (const { product, quantity } of grouped.values()) {
        product.stock = Number(product.stock || 0) - quantity;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));

    adminProducts = products.map((p, index) => normalizeProduct(p, index));

    order.stockDeducted = true;

    return true;
}

/* CẬP NHẬT ĐƠN */

function updateAdminOrder(encodedId) {
    const id = decodeURIComponent(encodedId);
    const statusInput = document.getElementById("adminOrderStatus");

    if (!statusInput) return;

    const newStatus = statusInput.value;

    if (!ORDER_STATUS_LIST.includes(newStatus) || newStatus === "Đã hủy") {
        alert("Trạng thái không hợp lệ!");
        return;
    }

    const orders = getAdminOrders();
    const index = orders.findIndex(o => getAdminOrderId(o) === id);

    if (index === -1) {
        alert("Không tìm thấy đơn!");
        return;
    }

    const order = orders[index];
    const currentStatus = getAdminOrderStatus(order);

    if (currentStatus === "Hoàn thành" || currentStatus === "Đã hủy") {
        alert("Đơn đã kết thúc!");
        return;
    }

    // Trừ kho trước khi hoàn thành
    if (newStatus === "Hoàn thành") {
        if (!deductOrderStock(order)) return;

        if (String(order.paymentMethod || "").toUpperCase() === "COD") {
            order.paymentStatus = "Đã thanh toán";
        }
    }

    order.status = newStatus;

    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(orders));

    alert("Đã cập nhật đơn hàng!");

    closeAdminOrderModal();
    renderProducts();
    renderAdminOrders();
    renderAdminCustomers();
    renderAdminCategories();
    renderAdminStatistics();
    updateDashboardStats();
}

/* HỦY ĐƠN */

function cancelAdminOrder(encodedId) {
    const id = decodeURIComponent(encodedId);

    if (!confirm("Bạn muốn hủy đơn hàng này?")) return;

    const orders = getAdminOrders();
    const index = orders.findIndex(o => getAdminOrderId(o) === id);

    if (index === -1) {
        alert("Không tìm thấy đơn!");
        return;
    }

    const order = orders[index];
    const status = getAdminOrderStatus(order);

    if (status === "Hoàn thành" || status === "Đã hủy") {
        alert("Đơn hàng đã kết thúc!");
        return;
    }

    order.status = "Đã hủy";

    if (
        String(order.paymentMethod || "").toUpperCase() === "BANK" &&
        String(order.paymentStatus || "").toLowerCase().includes("đã thanh toán")
    ) {
        order.paymentStatus = "Đã thanh toán - Chờ xử lý hoàn tiền";
    }

    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(orders));

    alert("Đã hủy đơn hàng!");

    closeAdminOrderModal();
    renderAdminOrders();
    renderAdminCustomers();
    renderAdminStatistics();
    updateDashboardStats();
}

function closeAdminOrderModal() {
    document.getElementById("orderDetailModal")?.classList.add("hidden");
}

function setupOrderSearch() {
    const search = document.getElementById("orderSearch");
    const filter = document.getElementById("orderStatusFilter");

    if (search && search.dataset.initialized !== "true") {
        search.dataset.initialized = "true";
        search.addEventListener("input", renderAdminOrders);
    }

    if (filter && filter.dataset.initialized !== "true") {
        filter.dataset.initialized = "true";
        filter.addEventListener("change", renderAdminOrders);
    }
}

/* KHÁCH HÀNG */

function getAdminCustomers() {
    const orders = getAdminOrders();
    const customerMap = new Map();

    orders.forEach(order => {
        const name = getAdminOrderCustomer(order);
        const phone = String(getAdminOrderPhone(order) || "").trim();
        const address = order.address ?? order.customerAddress ?? "";

        const key = phone
            ? "phone:" + phone
            : "name:" + String(name).trim().toLowerCase();

        if (!customerMap.has(key)) {
            customerMap.set(key, {
                key, name, phone, address, orders: [], totalSpent: 0
            });
        }

        const customer = customerMap.get(key);

        customer.orders.push(order);
        if (name && name !== "Chưa có tên") customer.name = name;
        if (phone) customer.phone = phone;
        if (address) customer.address = address;

        if (getAdminOrderStatus(order) === "Hoàn thành") {
            customer.totalSpent += getAdminOrderTotal(order);
        }
    });

    return Array.from(customerMap.values());
}

function renderAdminCustomers() {
    const tbody = document.getElementById("customerTableBody");
    const empty = document.getElementById("customerEmpty");
    if (!tbody) return;

    const customers = getAdminCustomers();
    const search = (document.getElementById("customerSearch")?.value || "")
        .trim().toLowerCase();

    const totalElement = document.getElementById("customerStatTotal");
    const purchasedElement = document.getElementById("customerStatPurchased");

    if (totalElement) totalElement.textContent = customers.length;

    if (purchasedElement) {
        purchasedElement.textContent = customers.filter(c =>
            c.orders.some(o => getAdminOrderStatus(o) === "Hoàn thành")
        ).length;
    }

    const filtered = customers.filter(c =>
        String(c.name).toLowerCase().includes(search) ||
        String(c.phone).toLowerCase().includes(search)
    );

    filtered.sort((a, b) => {
        const dateA = Math.max(...a.orders.map(o =>
            new Date(getAdminOrderDate(o)).getTime() || 0
        ));

        const dateB = Math.max(...b.orders.map(o =>
            new Date(getAdminOrderDate(o)).getTime() || 0
        ));

        return dateB - dateA;
    });

    tbody.innerHTML = "";

    if (!filtered.length) {
        empty?.classList.remove("hidden");
        return;
    }

    empty?.classList.add("hidden");

    filtered.forEach(customer => {
        const validOrders = customer.orders.filter(o =>
            getAdminOrderStatus(o) !== "Đã hủy"
        );

        const latestOrder = customer.orders.slice().sort((a, b) =>
            (new Date(getAdminOrderDate(b)).getTime() || 0) -
            (new Date(getAdminOrderDate(a)).getTime() || 0)
        )[0];

        const latestDate = latestOrder ? getAdminOrderDate(latestOrder) : "";
        const tr = document.createElement("tr");

        tr.className = "hover:bg-pink-50 transition";

        tr.innerHTML = `
            <td class="px-5 py-4">
                <div class="flex items-center gap-3">
                    <div class="w-11 h-11 rounded-full bg-pink-100 flex items-center justify-center">👤</div>
                    <p class="font-medium text-gray-800">${escapeHTML(customer.name)}</p>
                </div>
            </td>
            <td class="px-5 py-4 text-gray-600">${escapeHTML(customer.phone || "Chưa có")}</td>
            <td class="px-5 py-4">
                <span class="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs">
                    ${validOrders.length} đơn
                </span>
            </td>
            <td class="px-5 py-4 font-semibold text-pink-600">${formatMoney(customer.totalSpent)}</td>
            <td class="px-5 py-4 text-gray-500">
                ${latestDate ? escapeHTML(new Date(latestDate).toLocaleString("vi-VN")) : "Chưa có"}
            </td>
            <td class="px-5 py-4 text-center">
                <button onclick="viewAdminCustomer('${encodeURIComponent(customer.key)}')"
                    class="px-3 py-2 rounded-lg bg-pink-100 text-pink-600 hover:bg-pink-200">
                    Chi tiết
                </button>
            </td>
        `;

        tbody.appendChild(tr);
    });
}
/* CHI TIẾT KHÁCH HÀNG */

function viewAdminCustomer(encodedKey) {
    const key = decodeURIComponent(encodedKey);
    const customer = getAdminCustomers().find(c => c.key === key);

    if (!customer) {
        alert("Không tìm thấy khách hàng!");
        return;
    }

    const validOrders = customer.orders.filter(o =>
        getAdminOrderStatus(o) !== "Đã hủy"
    );

    const completedOrders = customer.orders.filter(o =>
        getAdminOrderStatus(o) === "Hoàn thành"
    );

    const modal = document.getElementById("orderDetailModal");
    const content = document.getElementById("orderDetailContent");

    if (!modal || !content) return;

    const orderHTML = customer.orders.slice().sort((a, b) =>
        (new Date(getAdminOrderDate(b)).getTime() || 0) -
        (new Date(getAdminOrderDate(a)).getTime() || 0)
    ).map(order => {
        const status = getAdminOrderStatus(order);
        const orderId = getAdminOrderId(order);

        return `
            <div class="border rounded-xl p-4 mb-3">
                <div class="flex flex-wrap justify-between gap-3">
                    <div>
                        <p class="font-semibold text-pink-600">${escapeHTML(orderId)}</p>
                        <p class="text-sm text-gray-500 mt-1">
                            ${escapeHTML(getAdminOrderDate(order) ?
                                new Date(getAdminOrderDate(order)).toLocaleString("vi-VN") : "Chưa có ngày")}
                        </p>
                    </div>
                    <span class="px-3 py-1 rounded-full text-xs font-medium ${getAdminStatusColor(status)}">
                        ${escapeHTML(status)}
                    </span>
                </div>
                <div class="flex justify-between items-center mt-4">
                    <span class="text-gray-500 text-sm">Tổng đơn</span>
                    <span class="font-semibold">${formatMoney(getAdminOrderTotal(order))}</span>
                </div>
                <div class="mt-3">
                    <button onclick="closeAdminOrderModal();changePage('orders');viewAdminOrder('${encodeURIComponent(orderId)}')"
                        class="text-pink-600 hover:text-pink-700 text-sm font-medium">
                        Xem đơn hàng
                    </button>
                </div>
            </div>
        `;
    }).join("");

    content.innerHTML = `
        <div class="space-y-6">
            <div class="bg-pink-50 rounded-2xl p-5">
                <div class="flex items-center gap-4 mb-5">
                    <div class="w-16 h-16 rounded-full bg-pink-200 flex items-center justify-center text-2xl">👤</div>
                    <div>
                        <h3 class="text-xl font-bold">${escapeHTML(customer.name)}</h3>
                        <p class="text-pink-600 mt-1">${escapeHTML(customer.phone || "Chưa có SĐT")}</p>
                    </div>
                </div>
                <div class="space-y-2 text-sm text-gray-600">
                    <p><strong>Địa chỉ:</strong> ${escapeHTML(customer.address || "Chưa có")}</p>
                    <p><strong>Số đơn:</strong> ${validOrders.length}</p>
                    <p><strong>Đơn hoàn thành:</strong> ${completedOrders.length}</p>
                    <p><strong>Tổng chi tiêu:</strong>
                        <span class="font-bold text-pink-600">${formatMoney(customer.totalSpent)}</span>
                    </p>
                </div>
            </div>
            <div>
                <h4 class="font-bold text-lg mb-4">Lịch sử mua hàng</h4>
                ${orderHTML || "Khách hàng chưa có đơn hàng."}
            </div>
            <div class="flex justify-end">
                <button onclick="closeAdminOrderModal()"
                    class="px-5 py-3 rounded-xl bg-gray-100 hover:bg-gray-200">
                    Đóng
                </button>
            </div>
        </div>
    `;

    modal.classList.remove("hidden");
}

function setupCustomerSearch() {
    const search = document.getElementById("customerSearch");
    if (!search || search.dataset.initialized === "true") return;

    search.dataset.initialized = "true";
    search.addEventListener("input", renderAdminCustomers);
}

/* DANH MỤC */

function loadAdminCategories() {
    try {
        const saved = localStorage.getItem(CATEGORY_STORAGE_KEY);

        if (saved !== null) {
            const parsed = JSON.parse(saved);
            adminCategories = Array.isArray(parsed)
                ? parsed
                : DEFAULT_CATEGORIES.map(c => ({ ...c }));
        } else {
            adminCategories = DEFAULT_CATEGORIES.map(c => ({ ...c }));
            saveAdminCategories(false);
        }
    } catch (error) {
        console.error("Lỗi tải danh mục:", error);
        adminCategories = DEFAULT_CATEGORIES.map(c => ({ ...c }));
    }

    renderAdminCategories();
    renderProductCategoryOptions();
    renderCategoryFilter();
}

function saveAdminCategories(render = true) {
    localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(adminCategories));

    if (render) {
        renderAdminCategories();
        renderProductCategoryOptions();
        renderCategoryFilter();
    }
}

function renderAdminCategories() {
    const tbody = document.getElementById("categoryTableBody");
    const empty = document.getElementById("categoryEmpty");

    const totalElement = document.getElementById("categoryStatTotal");
    const activeElement = document.getElementById("categoryStatActive");
    const productElement = document.getElementById("categoryStatProducts");

    const activeCategories = adminCategories.filter(c =>
        adminProducts.some(p => p.category === c.name)
    );

    if (totalElement) totalElement.textContent = adminCategories.length;
    if (activeElement) activeElement.textContent = activeCategories.length;
    if (productElement) productElement.textContent = adminProducts.length;

    if (!tbody) return;

    tbody.innerHTML = adminCategories.map(category => {
        const count = adminProducts.filter(p => p.category === category.name).length;

        return `
            <tr class="hover:bg-pink-50 transition border-b">
                <td class="px-5 py-4 font-semibold text-gray-800">${escapeHTML(category.name)}</td>
                <td class="px-5 py-4">
                    <span class="px-3 py-1 bg-gray-100 rounded-lg text-gray-600 text-sm">
                        ${escapeHTML(category.code)}
                    </span>
                </td>
                <td class="px-5 py-4">
                    <span class="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-sm">
                        ${count} sản phẩm
                    </span>
                </td>
                <td class="px-5 py-4">
                    <div class="flex justify-center gap-2">
                        <button onclick="editAdminCategory('${encodeURIComponent(category.id)}')"
                            class="px-3 py-2 rounded-lg border hover:bg-pink-50 hover:text-pink-600">
                            Sửa
                        </button>
                        <button onclick="deleteAdminCategory('${encodeURIComponent(category.id)}')"
                            class="px-3 py-2 rounded-lg border hover:bg-red-50 hover:text-red-600">
                            Xóa
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join("");

    empty?.classList.toggle("hidden", adminCategories.length > 0);
}

function renderProductCategoryOptions() {
    const select = document.getElementById("productCategory");
    if (!select) return;

    const currentValue = select.value;

    select.innerHTML = `
        <option value="">Chọn danh mục</option>
        ${adminCategories.map(c => `
            <option value="${escapeHTML(c.name)}">${escapeHTML(c.name)}</option>
        `).join("")}
    `;

    if (adminCategories.some(c => c.name === currentValue)) {
        select.value = currentValue;
    }
}

function openCategoryModal() {
    const form = document.getElementById("categoryForm");
    if (!form) return;

    form.reset();
    document.getElementById("editCategoryId").value = "";
    document.getElementById("categoryModalTitle").textContent = "Thêm danh mục";
    document.getElementById("categoryModal")?.classList.remove("hidden");
}

function closeCategoryModal() {
    document.getElementById("categoryModal")?.classList.add("hidden");
}

function editAdminCategory(encodedId) {
    const id = decodeURIComponent(encodedId);
    const category = adminCategories.find(c => String(c.id) === id);

    if (!category) {
        alert("Không tìm thấy danh mục!");
        return;
    }

    document.getElementById("editCategoryId").value = category.id;
    document.getElementById("categoryName").value = category.name;
    document.getElementById("categoryCode").value = category.code;
    document.getElementById("categoryModalTitle").textContent = "Cập nhật danh mục";
    document.getElementById("categoryModal")?.classList.remove("hidden");
}

function deleteAdminCategory(encodedId) {
    const id = decodeURIComponent(encodedId);
    const category = adminCategories.find(c => String(c.id) === id);

    if (!category) {
        alert("Không tìm thấy danh mục!");
        return;
    }

    const productCount = adminProducts.filter(p => p.category === category.name).length;

    if (productCount > 0) {
        alert(
            `Không thể xóa danh mục "${category.name}" vì đang có ${productCount} sản phẩm.\n` +
            "Vui lòng chuyển sản phẩm sang danh mục khác trước."
        );
        return;
    }

    if (!confirm(`Bạn có chắc muốn xóa danh mục "${category.name}"?`)) return;

    adminCategories = adminCategories.filter(c => String(c.id) !== id);
    saveAdminCategories();
    renderAdminStatistics();

    alert("Đã xóa danh mục!");
}

function setupCategoryForm() {
    const form = document.getElementById("categoryForm");
    if (!form || form.dataset.initialized === "true") return;

    form.dataset.initialized = "true";

    form.addEventListener("submit", function(e) {
        e.preventDefault();

        const id = document.getElementById("editCategoryId").value;
        const name = document.getElementById("categoryName").value.trim();
        let code = document.getElementById("categoryCode").value.trim();

        if (!name) {
            alert("Vui lòng nhập tên danh mục!");
            return;
        }

        code = createCategoryCode(code || name);

        if (!code) {
            alert("Mã danh mục không hợp lệ!");
            return;
        }

        const duplicateName = adminCategories.some(c =>
            c.name.toLowerCase() === name.toLowerCase() &&
            String(c.id) !== String(id)
        );

        const duplicateCode = adminCategories.some(c =>
            c.code.toLowerCase() === code.toLowerCase() &&
            String(c.id) !== String(id)
        );

        if (duplicateName) {
            alert("Tên danh mục đã tồn tại!");
            return;
        }

        if (duplicateCode) {
            alert("Mã danh mục đã tồn tại!");
            return;
        }

        if (id) {
            const index = adminCategories.findIndex(c => String(c.id) === String(id));

            if (index === -1) {
                alert("Không tìm thấy danh mục!");
                return;
            }

            const oldName = adminCategories[index].name;

            adminCategories[index] = {
                ...adminCategories[index],
                name, code
            };

            if (oldName !== name) {
                adminProducts = adminProducts.map(p =>
                    p.category === oldName ? { ...p, category: name } : p
                );

                saveProducts();
            }

            saveAdminCategories();
            renderProducts();
            renderAdminStatistics();

            alert("Cập nhật danh mục thành công!");
        } else {
            adminCategories.push({
                id: String(Date.now()),
                name,
                code
            });

            saveAdminCategories();
            renderAdminStatistics();

            alert("Thêm danh mục thành công!");
        }

        closeCategoryModal();
    });
}
/* THỐNG KÊ */

function renderAdminStatistics() {
    const orders = getAdminOrders();

    const completedOrders = orders.filter(o =>
        getAdminOrderStatus(o) === "Hoàn thành"
    );

    const revenue = completedOrders.reduce((sum, o) =>
        sum + getAdminOrderTotal(o), 0
    );

    const elements = {
        products: document.getElementById("statProducts"),
        customers: document.getElementById("statCustomers"),
        revenue: document.getElementById("statRevenue"),
        completed: document.getElementById("statCompletedOrders")
    };

    if (elements.products) elements.products.textContent = adminProducts.length;
    if (elements.customers) elements.customers.textContent = getAdminCustomers().length;
    if (elements.revenue) elements.revenue.textContent = formatMoney(revenue);
    if (elements.completed) elements.completed.textContent = completedOrders.length;

    renderStatisticsOrderStatus(orders);
    renderStatisticsMonthlyRevenue(completedOrders);
    renderStatisticsBestSeller();
}

function renderStatisticsOrderStatus(orders) {
    const container = document.getElementById("statOrderStatus");
    if (!container) return;

    const total = orders.length;

    if (!total) {
        container.innerHTML = `
            <p class="text-gray-400 text-center py-6">
                Chưa có dữ liệu đơn hàng
            </p>
        `;
        return;
    }

    container.innerHTML = ORDER_STATUS_LIST.map(status => {
        const count = orders.filter(o => getAdminOrderStatus(o) === status).length;
        const percent = count / total * 100;

        return `
            <div class="mb-5">
                <div class="flex justify-between mb-2">
                    <span class="text-sm font-medium">${escapeHTML(status)}</span>
                    <span class="text-sm font-semibold">${count} (${percent.toFixed(1)}%)</span>
                </div>
                <div class="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div class="h-full rounded-full bg-pink-500" style="width:${percent}%"></div>
                </div>
            </div>
        `;
    }).join("");
}

function renderStatisticsMonthlyRevenue(completedOrders) {
    const container = document.getElementById("statMonthlyRevenue");
    const empty = document.getElementById("statMonthlyEmpty");

    if (!container) return;

    const monthlyMap = new Map();

    completedOrders.forEach(order => {
        const date = getAdminOrderDate(order);
        if (!date) return;

        const d = new Date(date);
        if (isNaN(d.getTime())) return;

        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

        monthlyMap.set(key, (monthlyMap.get(key) || 0) + getAdminOrderTotal(order));
    });

    const monthlyData = Array.from(monthlyMap.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .slice(-12);

    container.innerHTML = "";

    if (!monthlyData.length) {
        empty?.classList.remove("hidden");
        return;
    }

    empty?.classList.add("hidden");

    const maxRevenue = Math.max(...monthlyData.map(i => i[1]), 1);

    container.innerHTML = monthlyData.map(([month, revenue]) => {
        const percent = revenue / maxRevenue * 100;
        const [year, monthNumber] = month.split("-");

        return `
            <div class="mb-5">
                <div class="flex justify-between gap-3 mb-2">
                    <span class="text-sm text-gray-600">Tháng ${monthNumber}/${year}</span>
                    <span class="font-semibold text-pink-600">${formatMoney(revenue)}</span>
                </div>
                <div class="w-full h-4 bg-gray-100 rounded-full overflow-hidden">
                    <div class="h-full bg-pink-500 rounded-full" style="width:${percent}%"></div>
                </div>
            </div>
        `;
    }).join("");
}

function renderStatisticsBestSeller() {
    const tbody = document.getElementById("statBestSellerBody");
    const empty = document.getElementById("statBestSellerEmpty");
    if (!tbody) return;

    const products = adminProducts
        .filter(p => p.bestSeller === true)
        .sort((a, b) => b.stock - a.stock);

    tbody.innerHTML = "";

    if (!products.length) {
        empty?.classList.remove("hidden");
        return;
    }

    empty?.classList.add("hidden");

    tbody.innerHTML = products.map(product => {
        const image = getAdminImagePath(product.image);

        return `
            <tr class="border-b hover:bg-pink-50">
                <td class="px-5 py-4">
                    <div class="flex items-center gap-3">
                        ${image ? `
                            <img src="${escapeHTML(image)}"
                                class="w-12 h-12 rounded-xl object-cover"
                                onerror="this.style.display='none'">
                        ` : `
                            <div class="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">🧸</div>
                        `}
                        <span class="font-medium">${escapeHTML(product.name)}</span>
                    </div>
                </td>
                <td class="px-5 py-4 text-gray-600">${escapeHTML(product.category)}</td>
                <td class="px-5 py-4 font-semibold text-pink-600">${formatMoney(product.price)}</td>
                <td class="px-5 py-4">${product.stock}</td>
            </tr>
        `;
    }).join("");
}

/* DASHBOARD */

function updateDashboardStats() {
    const totalProducts = document.getElementById("totalProducts");
    if (totalProducts) totalProducts.textContent = adminProducts.length;

    const orders = getAdminOrders();
    const totalOrders = document.getElementById("totalOrders");
    if (totalOrders) totalOrders.textContent = orders.length;

    const customers = getAdminCustomers();
    const totalCustomers = document.getElementById("totalCustomers");
    if (totalCustomers) totalCustomers.textContent = customers.length;

    const revenue = orders
        .filter(o => getAdminOrderStatus(o) === "Hoàn thành")
        .reduce((sum, o) => sum + getAdminOrderTotal(o), 0);

    const totalRevenue = document.getElementById("totalRevenue");
    if (totalRevenue) totalRevenue.textContent = formatMoney(revenue);
}

/* CHUYỂN TRANG */

function changePage(page, button = null) {
    const pageTitles = {
        overview: "Tổng quan",
        products: "Quản lý sản phẩm",
        orders: "Quản lý đơn hàng",
        customers: "Quản lý khách hàng",
        categories: "Quản lý danh mục",
        statistics: "Thống kê"
    };

    const overviewPage = document.getElementById("overviewPage");
    const otherPage = document.getElementById("otherPage");

    const pages = {
        products: document.getElementById("productsPage"),
        orders: document.getElementById("ordersPage"),
        customers: document.getElementById("customersPage"),
        categories: document.getElementById("categoriesPage"),
        statistics: document.getElementById("statisticsPage"),
        generic: document.getElementById("genericPage")
    };

    const pageTitle = document.getElementById("pageTitle");
    if (pageTitle) pageTitle.textContent = pageTitles[page] || "Quản trị";

    if (!overviewPage || !otherPage) return;

    overviewPage.classList.add("hidden");
    otherPage.classList.add("hidden");

    Object.values(pages).forEach(p => p?.classList.add("hidden"));

    if (page === "overview") {
        overviewPage.classList.remove("hidden");
    } else {
        otherPage.classList.remove("hidden");

        if (pages[page]) {
            pages[page].classList.remove("hidden");
        } else {
            pages.generic?.classList.remove("hidden");

            const title = document.getElementById("otherPageTitle");
            if (title) title.textContent = pageTitles[page] || "Chức năng";
        }

        if (page === "products") renderProducts();
        if (page === "orders") renderAdminOrders();
        if (page === "customers") renderAdminCustomers();
        if (page === "categories") renderAdminCategories();
        if (page === "statistics") renderAdminStatistics();
    }

    document.querySelectorAll(".menu-item").forEach(item => item.classList.remove("active"));
    button?.classList.add("active");

    updateDashboardStats();
}

/* KHỞI TẠO */

function initAdmin() {
    loadAdminCategories();
    loadProducts();

    renderProductCategoryOptions();
    renderCategoryFilter();

    setupProductForm();
    setupSearch();
    setupImagePathSuggestion();
    setupOrderSearch();
    setupCustomerSearch();
    setupCategoryForm();

    renderAdminOrders();
    renderAdminCustomers();
    renderAdminCategories();
    renderAdminStatistics();

    updateDashboardStats();
}

/* ĐỒNG BỘ */

window.addEventListener("storage", function(event) {
    if (event.key === STORAGE_KEY) {
        loadProducts();
        renderAdminCategories();
        renderAdminStatistics();
        renderAdminCustomers();
    }

    if (event.key === ORDER_STORAGE_KEY) {
        renderAdminOrders();
        renderAdminCustomers();
        renderAdminStatistics();
        updateDashboardStats();
    }

    if (event.key === CATEGORY_STORAGE_KEY) {
        loadAdminCategories();
        renderAdminStatistics();
    }
});

document.addEventListener("DOMContentLoaded", initAdmin);