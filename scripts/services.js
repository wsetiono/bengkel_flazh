// Services page specific JavaScript

// Declare servicePrices variable
const servicePrices = {
  service1: 100,
  service2: 200,
  service3: 300,
};

// Declare showNotification function
function showNotification(message, type = "success") {
  console.log(`Notification: ${message} (Type: ${type})`);
}

// Service filtering functionality
function filterServices(category) {
  const serviceCards = document.querySelectorAll(".service-card");
  const categoryButtons = document.querySelectorAll(".category-btn");

  // Update active button
  categoryButtons.forEach((btn) => btn.classList.remove("active"));
  event.target.classList.add("active");

  // Filter service cards
  serviceCards.forEach((card) => {
    if (category === "all" || card.dataset.category === category) {
      card.style.display = "block";
      card.style.animation = "fadeIn 0.5s ease";
    } else {
      card.style.display = "none";
    }
  });
}

// Service price calculator
function calculateServiceTotal(services) {
  let total = 0;
  services.forEach((service) => {
    if (servicePrices[service]) {
      total += servicePrices[service];
    }
  });
  return total;
}

// Add to cart functionality (for future enhancement)
function addToCart(serviceId, serviceName, price) {
  const cart = JSON.parse(localStorage.getItem("flazh-cart") || "[]");

  const existingItem = cart.find((item) => item.id === serviceId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: serviceId,
      name: serviceName,
      price: price,
      quantity: 1,
    });
  }

  localStorage.setItem("flazh-cart", JSON.stringify(cart));
  showNotification(`${serviceName} ditambahkan ke keranjang!`);
  updateCartCounter();
}

// Update cart counter in navigation
function updateCartCounter() {
  const cart = JSON.parse(localStorage.getItem("flazh-cart") || "[]");
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const cartCounter = document.getElementById("cartCounter");
  if (cartCounter) {
    cartCounter.textContent = totalItems;
    cartCounter.style.display = totalItems > 0 ? "block" : "none";
  }
}

// Service comparison functionality
let comparisonList = [];

function addToComparison(serviceId, serviceName) {
  if (comparisonList.length >= 3) {
    showNotification("Maksimal 3 layanan untuk perbandingan", "error");
    return;
  }

  if (!comparisonList.includes(serviceId)) {
    comparisonList.push(serviceId);
    showNotification(`${serviceName} ditambahkan ke perbandingan`);
    updateComparisonUI();
  }
}

function removeFromComparison(serviceId) {
  comparisonList = comparisonList.filter((id) => id !== serviceId);
  updateComparisonUI();
}

function updateComparisonUI() {
  const compareButton = document.getElementById("compareButton");
  if (compareButton) {
    compareButton.style.display = comparisonList.length > 1 ? "block" : "none";
    compareButton.textContent = `Bandingkan (${comparisonList.length})`;
  }
}

// Service search functionality
function searchServices() {
  const searchTerm = document
    .getElementById("serviceSearch")
    .value.toLowerCase();
  const serviceCards = document.querySelectorAll(".service-card");

  serviceCards.forEach((card) => {
    const serviceName = card.querySelector("h3").textContent.toLowerCase();
    const serviceDescription = card
      .querySelector("p")
      .textContent.toLowerCase();

    if (
      serviceName.includes(searchTerm) ||
      serviceDescription.includes(searchTerm)
    ) {
      card.style.display = "block";
    } else {
      card.style.display = "none";
    }
  });
}

// Initialize services page
document.addEventListener("DOMContentLoaded", () => {
  updateCartCounter();

  // Add search functionality if search input exists
  const searchInput = document.getElementById("serviceSearch");
  if (searchInput) {
    searchInput.addEventListener("input", searchServices);
  }

  // Add animation to service cards on scroll
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.animation = "slideInUp 0.6s ease forwards";
      }
    });
  }, observerOptions);

  document.querySelectorAll(".service-card").forEach((card) => {
    observer.observe(card);
  });
});

// Add CSS animations
const serviceStyles = document.createElement("style");
serviceStyles.textContent = `
    .service-categories {
        display: flex;
        justify-content: center;
        gap: 1rem;
        margin-bottom: 2rem;
        flex-wrap: wrap;
    }
    
    .category-btn {
        padding: 0.75rem 1.5rem;
        border: 2px solid var(--primary);
        background: transparent;
        color: var(--primary);
        border-radius: var(--radius);
        cursor: pointer;
        transition: all 0.3s ease;
        font-weight: 600;
    }
    
    .category-btn:hover,
    .category-btn.active {
        background: var(--primary);
        color: var(--primary-foreground);
    }
    
    .service-card {
        position: relative;
        overflow: hidden;
    }
    
    .service-icon {
        font-size: 3rem;
        text-align: center;
        margin-bottom: 1rem;
    }
    
    .service-price {
        font-size: 1.25rem;
        font-weight: 700;
        color: var(--secondary);
        margin-bottom: 1rem;
    }
    
    .service-features {
        list-style: none;
        margin: 1rem 0;
    }
    
    .service-features li {
        padding: 0.25rem 0;
        color: var(--muted-foreground);
    }
    
    .package-card {
        position: relative;
        text-align: center;
    }
    
    .package-badge {
        position: absolute;
        top: -10px;
        right: -10px;
        background: var(--secondary);
        color: var(--secondary-foreground);
        padding: 0.5rem 1rem;
        border-radius: var(--radius);
        font-size: 0.8rem;
        font-weight: 700;
        transform: rotate(15deg);
    }
    
    .package-price {
        margin: 1rem 0;
    }
    
    .old-price {
        text-decoration: line-through;
        color: var(--muted-foreground);
        margin-right: 0.5rem;
    }
    
    .new-price {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--secondary);
    }
    
    .package-features {
        list-style: none;
        margin: 1.5rem 0;
        text-align: left;
    }
    
    .package-features li {
        padding: 0.5rem 0;
        border-bottom: 1px solid var(--border);
    }
    
    .feature-item {
        text-align: center;
        padding: 1rem;
    }
    
    .feature-icon {
        font-size: 2.5rem;
        margin-bottom: 1rem;
    }
    
    .feature-item h4 {
        margin-bottom: 0.5rem;
        color: var(--primary);
    }
    
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @media (max-width: 768px) {
        .service-categories {
            justify-content: flex-start;
            overflow-x: auto;
            padding-bottom: 0.5rem;
        }
        
        .category-btn {
            white-space: nowrap;
            flex-shrink: 0;
        }
        
        .package-badge {
            position: static;
            transform: none;
            display: inline-block;
            margin-bottom: 1rem;
        }
    }
`;
document.head.appendChild(serviceStyles);
