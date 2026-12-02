
// =========================================
// TRUNG BEAR - DỮ LIỆU CỬA HÀNG
// =========================================

const STORE_KEY = "trungBearAdminProducts";
const CART_KEY = "trungBearCart";

// =========================================
// LẤY SẢN PHẨM TỪ TRANG QUẢN TRỊ
// =========================================

function getStoreProducts() {

    const savedProducts = localStorage.getItem(STORE_KEY);

    // Nếu có dữ liệu đã quản lý ở trang admin
    if (savedProducts) {
        try {
            return JSON.parse(savedProducts);
        } catch (error) {
            console.error("Lỗi đọc dữ liệu sản phẩm:", error);
        }
    }

    // Nếu chưa có dữ liệu admin thì lấy sản phẩm gốc
    if (typeof products !== "undefined") {
        return products;
    }

    return [];
}

// =========================================
// GIỎ HÀNG - LẤY DỮ LIỆU
// =========================================

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (error) {
        console.error("Lỗi đọc giỏ hàng:", error);
        return [];
    }
}

// =========================================
// GIỎ HÀNG - LƯU DỮ LIỆU
// =========================================

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// =========================================
// ĐỊNH DẠNG GIÁ
// =========================================

function formatMoney(value) {
    return Number(value || 0).toLocaleString("vi-VN") + "đ";
}

// =========================================
// LẤY GIÁ SẢN PHẨM
// =========================================

function getProductPrice(product) {

    let price = product.price ?? product.donGia ?? product.gia ?? 0;

    if (typeof price === "string") {
        price = price.replace(/[^\d]/g, "");
    }

    return Number(price) || 0;
}

// =========================================
// LẤY TÊN SẢN PHẨM
// =========================================

function getProductName(product) {
    return product.name ||
           product.tenSP ||
           product.ten ||
           "Sản phẩm";
}

// =========================================
// LẤY HÌNH ẢNH SẢN PHẨM
// =========================================

function getProductImage(product) {
    return product.image ||
           product.imageUrl ||
           product.img ||
           product.hinhAnh ||
           "./assets/no-image.png";
}

// =========================================
// LẤY ID SẢN PHẨM
// =========================================

function getProductId(product) {
    return product.id ?? product.maSP;
}

// =========================================
// TÌM SẢN PHẨM
// =========================================

function findProduct(productId) {

    const allProducts = getStoreProducts();

    return allProducts.find(product =>
        String(getProductId(product)) === String(productId)
    );
}

// =========================================
// THÊM SẢN PHẨM VÀO GIỎ HÀNG
// =========================================

function addToCart(productId, quantity = 1) {

    const product = findProduct(productId);

    if (!product) {
        alert("Không tìm thấy sản phẩm!");
        return;
    }

    const cart = getCart();

    const id = String(getProductId(product));

    const existingItem = cart.find(item =>
        String(item.productId) === id
    );

    const productData = {
        productId: id,
        name: getProductName(product),
        price: getProductPrice(product),
        image: getProductImage(product)
    };

    quantity = Math.max(1, Number(quantity) || 1);

    // Nếu sản phẩm đã có trong giỏ thì tăng số lượng
    if (existingItem) {

        existingItem.quantity =
            Number(existingItem.quantity || 0) + quantity;

        existingItem.name = productData.name;
        existingItem.price = productData.price;
        existingItem.image = productData.image;

    } else {

        // Nếu chưa có thì thêm sản phẩm mới
        cart.push({
            ...productData,
            quantity: quantity
        });

    }

    saveCart(cart);

    updateCartBadge();

    alert("Đã thêm sản phẩm vào giỏ hàng!");
}

// =========================================
// CẬP NHẬT SỐ LƯỢNG ICON GIỎ HÀNG
// =========================================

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
// CẬP NHẬT ICON KHI GIỎ HÀNG THAY ĐỔI
// =========================================

window.addEventListener("storage", function(event) {

    if (event.key === CART_KEY) {
        updateCartBadge();
    }

});
