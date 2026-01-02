// Mock Data for Products
const products = [
    {
        id: 1,
        name: "Beras Premium 5kg",
        price: 65000,
        category: "Beras",
        image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400"
    },
    {
        id: 2,
        name: "Minyak Goreng 2L",
        price: 35000,
        category: "Minyak",
        image: "https://images.unsplash.com/photo-1620706857370-e1b9770e8bb1?auto=format&fit=crop&q=80&w=400"
    },
    {
        id: 3,
        name: "Gula Pasir 1kg",
        price: 16000,
        category: "Gula",
        image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=400"
    },
    {
        id: 4,
        name: "Telur Ayam 1kg",
        price: 28000,
        category: "Telur",
        image: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&q=80&w=400"
    },
    {
        id: 5,
        name: "Tepung Terigu 1kg",
        price: 12000,
        category: "Tepung",
        image: "https://images.unsplash.com/photo-1627485937980-221c88ac04f9?auto=format&fit=crop&q=80&w=400"
    },
    {
        id: 6,
        name: "Kopi Renteng (10pcs)",
        price: 15000,
        category: "Kopi",
        image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&q=80&w=400"
    }
];

// Config
const ADMIN_FEE_BASE = 5000;
const ADMIN_FEE_PERCENT = 0.005; // 0.5%
const WA_NUMBER = "6282271579256"; // Updated to user's number

// DOM Elements
const productList = document.getElementById('product-list');
const transferInput = document.getElementById('transferAmount');
const displayAmount = document.getElementById('displayAmount');
const displayFee = document.getElementById('displayFee');
const displayTotal = document.getElementById('displayTotal');
const waButton = document.getElementById('waButton');
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navLinks = document.querySelector('.nav-links');

// Format Currency
const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(number);
};

// Render Products
const renderProducts = () => {
    // Check if products exist in local storage (managed by admin), else use mock
    const storedProducts = localStorage.getItem('products');
    const data = storedProducts ? JSON.parse(storedProducts) : products;

    if (!productList) return;

    productList.innerHTML = data.map(product => {
        const thumbnail = Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : (product.image || 'https://via.placeholder.com/300');

        return `
        <div class="product-card">
            <div class="product-image">
                <img src="${thumbnail}" alt="${product.name}" loading="lazy">
            </div>
            <div class="product-details">
                <div class="product-category">${product.category}</div>
                <h3 class="product-title">${product.name}</h3>
                <div class="product-price">${formatRupiah(product.price)}</div>
                <a href="https://wa.me/${WA_NUMBER}?text=Halo, saya mau pesan ${product.name}" target="_blank" class="btn btn-outline" style="width:100%; margin-top:1rem; padding: 0.5rem">
                    <i class="fa-solid fa-cart-plus"></i> Pesan
                </a>
            </div>
        </div>
    `}).join('');
};

// Calculate Transfer Fee
const calculateFee = () => {
    const amount = parseFloat(transferInput.value) || 0;

    if (amount <= 0) {
        displayAmount.textContent = formatRupiah(0);
        displayFee.textContent = formatRupiah(0);
        displayTotal.textContent = formatRupiah(0);
        return;
    }

    const fee = ADMIN_FEE_BASE + (amount * ADMIN_FEE_PERCENT);
    const total = amount + fee;

    displayAmount.textContent = formatRupiah(amount);
    displayFee.textContent = formatRupiah(fee);
    displayTotal.textContent = formatRupiah(total);
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();

    // Event Listeners
    if (transferInput) {
        transferInput.addEventListener('input', calculateFee);
    }

    if (waButton && transferInput) {
        waButton.addEventListener('click', () => {
            const amount = transferInput.value;
            if (!amount || amount < 10000) {
                alert('Minimal transfer Rp 10.000');
                return;
            }
            const message = `Halo, saya mau transfer uang senilai ${formatRupiah(amount)}. Mohon diproses.`;
            window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');
        });
    }

    // Mobile Menu Toggle
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const icon = mobileMenuBtn.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.add('fa-bars');
                icon.classList.remove('fa-times');
            }
        });
    }

    // Smooth Scroll for Anchors
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            navLinks.classList.remove('active'); // Close menu on click
            const icon = mobileMenuBtn.querySelector('i');
            if (icon) {
                icon.classList.add('fa-bars');
                icon.classList.remove('fa-times');
            }

            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // Listen for storage changes (Real-time updates from Admin)
    window.addEventListener('storage', (e) => {
        if (e.key === 'products') {
            renderProducts();
        }
    });
});
