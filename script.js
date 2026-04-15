
const App = (() => {
    const state = {
        products: [],
        filteredProducts: [],
        isLoading: true,
        error: null
    };

    const API_URL = 'https://makeup-api.herokuapp.com/api/v1/products.json?brand=clinique';


    const DOM = {
        navbar: document.getElementById('navbar'),
        hamburger: document.getElementById('hamburger'),
        navLinks: document.getElementById('nav-links'),
        grid: document.getElementById('products-grid'),
        status: document.getElementById('status-container'),
        searchInput: document.getElementById('search-input'),
        typeFilter: document.getElementById('type-filter'),
        modal: document.getElementById('product-modal'),
        modalBody: document.getElementById('modal-body'),
        closeModalBtn: document.getElementById('close-modal')
    };

    // API
    const fetchProducts = async () => {
        try {
            renderStatus('loading');
            const response = await fetch(API_URL);
            
            if (!response.ok) throw new Error('Failed to fetch data');
            
            const data = await response.json();
            
            state.products = data.filter(item => item.price > 0 && item.image_link);
            state.filteredProducts = [...state.products];
            
            state.isLoading = false;
            clearStatus();
            renderProducts(state.filteredProducts);
            
        } catch (error) {
            state.isLoading = false;
            state.error = "We're currently updating our catalog. Please try again later.";
            renderStatus('error', state.error);
            console.error('API Error:', error);
        }
    };

    
    const renderStatus = (type, message = '') => {
        if (type === 'loading') {
            DOM.status.innerHTML = `<div class="loader"></div>`;
        } else if (type === 'error') {
            DOM.status.innerHTML = `<div class="error-message">${message}</div>`;
        }
    };

    const clearStatus = () => {
        DOM.status.innerHTML = '';
    };

    const formatPrice = (price) => {
        const num = parseFloat(price);
        return isNaN(num) ? 'N/A' : `$${num.toFixed(2)}`;
    };

    const renderProducts = (productsToRender) => {
        DOM.grid.innerHTML = '';

        if (productsToRender.length === 0) {
            DOM.grid.innerHTML = `<p style="grid-column: 1/-1; text-align:center; color:#777;">No products found matching your criteria.</p>`;
            return;
        }

        const fallbackImg = "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=300&q=80";

        productsToRender.forEach((product, index) => {
            const card = document.createElement('div');
            card.className = 'product-card';
            
            card.style.animation = `fadeInUp 0.6s ease ${index * 0.05}s forwards`;
            card.style.opacity = '0';
            
            card.innerHTML = `
                <div class="product-image-container">
                    <img src="${product.image_link}" alt="${product.name}" onerror="this.onerror=null;this.src='${fallbackImg}';">
                </div>
                <div class="product-info">
                    <div>
                        <div class="product-brand">${product.brand || 'AURA'}</div>
                        <h3 class="product-name">${product.name}</h3>
                    </div>
                    <div class="product-price">${formatPrice(product.price)}</div>
                </div>
            `;
            
            card.addEventListener('click', () => openModal(product.id));
            DOM.grid.appendChild(card);
        });
    };

    // Filters
    const handleFilters = () => {
        const searchTerm = DOM.searchInput.value.toLowerCase();
        const typeTerm = DOM.typeFilter.value.toLowerCase();

        state.filteredProducts = state.products.filter(product => {
            const matchesSearch = product.name.toLowerCase().includes(searchTerm) || 
                (product.brand && product.brand.toLowerCase().includes(searchTerm));
            
            const matchesType = typeTerm === 'all' || 
                (product.product_type && product.product_type.toLowerCase() === typeTerm);

            return matchesSearch && matchesType;
        });

        renderProducts(state.filteredProducts);
    };

    // Modal
    const openModal = (id) => {
        const product = state.products.find(p => p.id === id);
        if (!product) return;

        const fallbackImg = "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80";

        DOM.modalBody.innerHTML = `
            <div class="modal-image">
                <img src="${product.image_link}" alt="${product.name}" onerror="this.onerror=null;this.src='${fallbackImg}';">
            </div>
            <div class="modal-info">
                <div class="modal-brand">${product.brand || 'AURA Signature'}</div>
                <h2>${product.name}</h2>
                <div class="modal-price">${formatPrice(product.price)}</div>
                <p class="modal-desc">${product.description ? product.description.substring(0, 300) + '...' : 'A premium cosmetic formulation crafted for lasting perfection.'}</p>
                
                <a href="${product.product_link}" target="_blank" class="cta-button" style="display:inline-block; margin-top:20px;">
                    View Official Store
                </a>
            </div>
        `;

        DOM.modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    };

    const closeModal = () => {
        DOM.modal.classList.remove('active');
        document.body.style.overflow = 'auto';
        
        // Wait for transition before clearing
        setTimeout(() => {
            DOM.modalBody.innerHTML = '';
        }, 300);
    };

    // UI Interactions
    const setupEventListeners = () => {
        // NavBar effect
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                DOM.navbar.classList.add('scrolled');
            } else {
                DOM.navbar.classList.remove('scrolled');
            }
        });

        // Mobile Menu Toggle
        DOM.hamburger.addEventListener('click', () => {
            DOM.navLinks.classList.toggle('active');
        });

        // Close mobile menu when link is clicked
        DOM.navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                DOM.navLinks.classList.remove('active');
            });
        });
        
        DOM.searchInput.addEventListener('input', handleFilters);
        DOM.typeFilter.addEventListener('change', handleFilters);

        // Modal Close
        DOM.closeModalBtn.addEventListener('click', closeModal);
        DOM.modal.addEventListener('click', (e) => {
            if (e.target === DOM.modal) closeModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && DOM.modal.classList.contains('active')) {
                closeModal();
            }
        });
    };

    // Initialization
    const init = () => {
        setupEventListeners();
        fetchProducts();
    };

    return { init };
})();

// Boot up the application
document.addEventListener('DOMContentLoaded', App.init);