// Auth Config
const ADMIN_USER = "admin";
const ADMIN_PASS = "admin123";

// DOM Elements
const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const logoutBtn = document.getElementById('logoutBtn');

const productsTableBody = document.getElementById('productsTableBody');
const addProductBtn = document.getElementById('addProductBtn');
const productModal = document.getElementById('productModal');
const closeModal = document.getElementById('closeModal');
const productForm = document.getElementById('productForm');
const modalTitle = document.getElementById('modalTitle');

// Form Inputs
const prodName = document.getElementById('prodName');
const prodCategory = document.getElementById('prodCategory');
const prodPrice = document.getElementById('prodPrice');
const prodImages = document.getElementById('prodImages'); // File Input
const imagePreviewContainer = document.getElementById('imagePreviewContainer');
const editId = document.getElementById('editId');
const existingImagesInput = document.getElementById('existingImages');

// Format Currency
const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(number);
};

// State Management
const checkLogin = () => {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (isLoggedIn) {
        loginSection.style.display = 'none';
        dashboardSection.style.display = 'block';
        loadProducts();
    } else {
        loginSection.style.display = 'block';
        dashboardSection.style.display = 'none';
    }
};

// Login Logic
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = usernameInput.value;
    const pass = passwordInput.value;

    if (user === ADMIN_USER && pass === ADMIN_PASS) {
        localStorage.setItem('isLoggedIn', 'true');
        checkLogin();
        loginForm.reset();
    } else {
        alert('Username atau Password salah!');
    }
});

// Logout Logic
logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('isLoggedIn');
    checkLogin();
});

// Helper: Resize and Convert Image to Base64 (COMPRESSION LOGIC)
const processImage = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 800; // Resize to max 800px width
                const scaleSize = MAX_WIDTH / img.width;

                // Only resize if wider than MAX_WIDTH
                if (img.width > MAX_WIDTH) {
                    canvas.width = MAX_WIDTH;
                    canvas.height = img.height * scaleSize;
                } else {
                    canvas.width = img.width;
                    canvas.height = img.height;
                }

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                // Compress to JPEG 0.7 quality to save space
                resolve(canvas.toDataURL('image/jpeg', 0.7));
            };
        };
        reader.onerror = error => reject(error);
    });
};

// Image Preview Logic
prodImages.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files);
    imagePreviewContainer.innerHTML = ''; // Clear previous

    if (files.length > 0) {
        for (const file of files) {
            try {
                // Show preview using blob URL for performance (no compression needed for preview)
                const img = document.createElement('img');
                img.src = URL.createObjectURL(file);
                img.style.width = '80px';
                img.style.height = '80px';
                img.style.objectFit = 'cover';
                img.style.borderRadius = '8px';
                img.style.border = '1px solid #ddd';
                imagePreviewContainer.appendChild(img);
            } catch (err) {
                console.error(err);
            }
        }
    }
});

// Product Management
const getProducts = () => {
    try {
        const stored = localStorage.getItem('products');
        // Default initial data
        const defaults = [
            { id: 1, name: "Beras Premium 5kg", price: 65000, category: "Beras", image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400", images: ["https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400"] },
        ];
        if (!stored) {
            localStorage.setItem('products', JSON.stringify(defaults));
            return defaults;
        }
        return JSON.parse(stored);
    } catch (e) {
        console.error("Error loading products", e);
        return [];
    }
};

const saveProducts = (products) => {
    try {
        localStorage.setItem('products', JSON.stringify(products));
        loadProducts();
        return true;
    } catch (e) {
        if (e.name === 'QuotaExceededError') {
            alert("PENYIMPANAN PENUH! \nGambar yang Anda upload terlalu banyak/besar.\nTips: Hapus produk lama atau gunakan gambar yang lebih kecil.");
        } else {
            alert("Gagal menyimpan data: " + e.message);
        }
        return false;
    }
};

const loadProducts = () => {
    const products = getProducts();
    productsTableBody.innerHTML = products.map(p => {
        // Handle both new array structure and legacy string structure
        const thumbnail = Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : (p.image || 'https://via.placeholder.com/50');

        return `
        <tr>
            <td><img src="${thumbnail}" alt="${p.name}" class="product-thumb"></td>
            <td><strong>${p.name}</strong></td>
            <td><span class="badge" style="background: #e5e7eb; color: #374151; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem;">${p.category}</span></td>
            <td style="font-family: monospace; font-size: 1rem;">${formatRupiah(p.price)}</td>
            <td style="text-align: right;">
                <button onclick="editProduct(${p.id})" class="btn-action" title="Edit">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button onclick="deleteProduct(${p.id})" class="btn-action delete" title="Hapus">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        </tr>
    `}).join('');
};

window.editProduct = (id) => {
    const products = getProducts();
    const product = products.find(p => p.id === id);
    if (product) {
        modalTitle.textContent = "Edit Produk";
        editId.value = product.id;
        prodName.value = product.name;
        prodCategory.value = product.category;
        prodPrice.value = product.price;

        // Handle Images
        const images = Array.isArray(product.images) && product.images.length > 0 ? product.images : (product.image ? [product.image] : []);
        existingImagesInput.value = JSON.stringify(images);

        // Show previews
        imagePreviewContainer.innerHTML = '';
        images.forEach(imgUrl => {
            const img = document.createElement('img');
            img.src = imgUrl;
            img.style.width = '80px';
            img.style.height = '80px';
            img.style.objectFit = 'cover';
            img.style.borderRadius = '8px';
            img.style.border = '1px solid #ddd';
            imagePreviewContainer.appendChild(img);
        });

        // Open Modal
        productModal.classList.add('active');
        prodImages.removeAttribute('required'); // Not required when editing with existing images
    }
};

window.deleteProduct = (id) => {
    if (confirm('Yakin ingin menghapus produk ini?')) {
        const products = getProducts();
        const updated = products.filter(p => p.id !== id);
        saveProducts(updated);
    }
};

// Add/Update Logic
productForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // UI Feedback
    const submitBtn = productForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Sedang Memproses & Mengompres Gambar...";
    submitBtn.disabled = true;

    try {
        const id = editId.value;
        const name = prodName.value;
        const category = prodCategory.value;
        const price = Number(prodPrice.value);

        // Process Images
        let finalImages = [];
        const newFiles = Array.from(prodImages.files);

        if (newFiles.length > 0) {
            // Convert AND Compress new files
            for (const file of newFiles) {
                try {
                    const base64 = await processImage(file);
                    finalImages.push(base64);
                } catch (imgErr) {
                    console.error("Gagal proses gambar:", imgErr);
                    alert("Gagal memproses salah satu gambar.");
                    return;
                }
            }
        } else if (existingImagesInput.value) {
            // Keep existing if no new files
            finalImages = JSON.parse(existingImagesInput.value);
        }

        // Validation
        if (finalImages.length < 3) {
            alert('Wajib upload minimal 3 gambar produk!');
            return;
        }

        const products = getProducts();

        if (id) {
            // Edit Mode
            const index = products.findIndex(p => p.id == id);
            if (index !== -1) {
                products[index] = {
                    ...products[index],
                    name,
                    category,
                    price,
                    image: finalImages[0],
                    images: finalImages
                };
            }
        } else {
            // Add Mode
            const newProduct = {
                id: Date.now(),
                name,
                category,
                price,
                image: finalImages[0],
                images: finalImages
            };
            products.push(newProduct);
        }

        if (saveProducts(products)) {
            productModal.classList.remove('active');
            productForm.reset();
            imagePreviewContainer.innerHTML = '';
            existingImagesInput.value = '';
            prodImages.setAttribute('required', 'true');
            alert("Produk berhasil disimpan!");
        }
    } catch (err) {
        console.error(err);
        alert("Terjadi kesalahan sistem: " + err.message);
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
});

// Modal Controls
addProductBtn.addEventListener('click', () => {
    modalTitle.textContent = "Tambah Produk";
    productForm.reset();
    editId.value = '';
    imagePreviewContainer.innerHTML = '';
    existingImagesInput.value = '';
    prodImages.setAttribute('required', 'true');
    productModal.classList.add('active');
});

closeModal.addEventListener('click', () => {
    productModal.classList.remove('active');
});

// Initial Load
document.addEventListener('DOMContentLoaded', checkLogin);
