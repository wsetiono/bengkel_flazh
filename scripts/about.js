// About page specific JavaScript

// Initialize about page
document.addEventListener("DOMContentLoaded", () => {
  initializeAboutPage();
  setupAnimations();
  setupCounterAnimations();
});

function initializeAboutPage() {
  // Add any initialization logic here
  console.log("About page initialized");
}

function setupAnimations() {
  // Intersection Observer for scroll animations
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("animate-in");
      }
    });
  }, observerOptions);

  // Observe elements for animation
  const animateElements = document.querySelectorAll(
    ".card, .value-item, .team-member, .facility-item, .timeline-item"
  );
  animateElements.forEach((element) => {
    observer.observe(element);
  });
}

function setupCounterAnimations() {
  const counters = document.querySelectorAll(".stat-number");
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => {
    counterObserver.observe(counter);
  });
}

function animateCounter(element) {
  const target = element.textContent;
  const isPercentage = target.includes("%");
  const isThousands = target.includes("K+");
  const isYears = target.includes("+");

  let numericTarget;
  if (isPercentage) {
    numericTarget = Number.parseInt(target.replace("%", ""));
  } else if (isThousands) {
    numericTarget = Number.parseInt(target.replace("K+", "")) * 1000;
  } else if (isYears) {
    numericTarget = Number.parseInt(target.replace("+", ""));
  } else {
    numericTarget = Number.parseInt(target);
  }

  let current = 0;
  const increment = numericTarget / 50; // 50 steps
  const timer = setInterval(() => {
    current += increment;
    if (current >= numericTarget) {
      current = numericTarget;
      clearInterval(timer);
    }

    // Format the display
    let displayValue;
    if (isPercentage) {
      displayValue = Math.floor(current) + "%";
    } else if (isThousands) {
      displayValue = Math.floor(current / 1000) + "K+";
    } else if (isYears) {
      displayValue = Math.floor(current) + "+";
    } else {
      displayValue = Math.floor(current).toLocaleString();
    }

    element.textContent = displayValue;
  }, 50);
}

// Timeline interaction
function setupTimelineInteraction() {
  const timelineItems = document.querySelectorAll(".timeline-item");

  timelineItems.forEach((item) => {
    item.addEventListener("click", function () {
      // Remove active class from all items
      timelineItems.forEach((i) => i.classList.remove("active"));

      // Add active class to clicked item
      this.classList.add("active");

      // Optional: Show more details or trigger animation
      const content = this.querySelector(".timeline-content");
      content.style.transform = "scale(1.05)";

      setTimeout(() => {
        content.style.transform = "scale(1)";
      }, 200);
    });
  });
}

// Team member interaction
function setupTeamInteraction() {
  const teamMembers = document.querySelectorAll(".team-member");

  teamMembers.forEach((member) => {
    member.addEventListener("mouseenter", function () {
      this.style.transform = "translateY(-10px) scale(1.02)";
    });

    member.addEventListener("mouseleave", function () {
      this.style.transform = "translateY(0) scale(1)";
    });
  });
}

// Facility showcase
function setupFacilityShowcase() {
  const facilityItems = document.querySelectorAll(".facility-item");

  facilityItems.forEach((item, index) => {
    item.style.animationDelay = `${index * 0.1}s`;

    item.addEventListener("click", function () {
      // Add a pulse effect
      this.style.animation = "pulse 0.6s ease-in-out";

      setTimeout(() => {
        this.style.animation = "";
      }, 600);
    });
  });
}

// Initialize additional interactions
document.addEventListener("DOMContentLoaded", () => {
  setupTimelineInteraction();
  setupTeamInteraction();
  setupFacilityShowcase();
});

// Add CSS animations and styles
const aboutStyles = document.createElement("style");
aboutStyles.textContent = `
    .story-container {
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 3rem;
        align-items: start;
    }
    
    .story-content {
        font-size: 1.1rem;
        line-height: 1.8;
    }
    
    .story-content h2 {
        color: var(--primary);
        margin-bottom: 2rem;
        font-size: 2.5rem;
    }
    
    .story-content p {
        margin-bottom: 1.5rem;
        text-align: justify;
    }
    
    .story-stats {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1.5rem;
    }
    
    .stat-item {
        text-align: center;
        padding: 1.5rem;
        background: var(--card);
        border-radius: var(--radius);
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        transition: transform 0.3s ease;
    }
    
    .stat-item:hover {
        transform: translateY(-5px);
    }
    
    .stat-number {
        font-size: 2.5rem;
        font-weight: 700;
        color: var(--primary);
        margin-bottom: 0.5rem;
    }
    
    .stat-label {
        font-size: 0.9rem;
        color: var(--muted-foreground);
        font-weight: 600;
    }
    
    .mission-vision {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 2rem;
    }
    
    .mission, .vision {
        text-align: center;
        padding: 2rem;
    }
    
    .mv-icon {
        font-size: 4rem;
        margin-bottom: 1rem;
    }
    
    .mission h3, .vision h3 {
        color: var(--primary);
        margin-bottom: 1rem;
        font-size: 1.8rem;
    }
    
    .value-item {
        text-align: center;
        padding: 1.5rem;
        transition: transform 0.3s ease;
    }
    
    .value-item:hover {
        transform: translateY(-5px);
    }
    
    .value-icon {
        font-size: 3rem;
        margin-bottom: 1rem;
    }
    
    .value-item h4 {
        color: var(--primary);
        margin-bottom: 1rem;
        font-size: 1.3rem;
    }
    
    .team-member {
        text-align: center;
        padding: 2rem;
        transition: all 0.3s ease;
    }
    
    .member-photo {
        font-size: 4rem;
        margin-bottom: 1rem;
    }
    
    .member-position {
        color: var(--primary);
        font-weight: 600;
        margin-bottom: 0.5rem;
    }
    
    .member-experience {
        color: var(--secondary);
        font-weight: 600;
        margin-bottom: 1rem;
        font-size: 0.9rem;
    }
    
    .certifications {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 3rem;
    }
    
    .cert-category h3 {
        color: var(--primary);
        margin-bottom: 2rem;
        font-size: 1.8rem;
        text-align: center;
    }
    
    .cert-list {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
    }
    
    .cert-item {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1rem;
        background: var(--card);
        border-radius: var(--radius);
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        transition: transform 0.3s ease;
    }
    
    .cert-item:hover {
        transform: translateX(10px);
    }
    
    .cert-icon {
        font-size: 2rem;
        flex-shrink: 0;
    }
    
    .cert-info h4 {
        color: var(--primary);
        margin-bottom: 0.5rem;
    }
    
    .cert-info p {
        font-size: 0.9rem;
        color: var(--muted-foreground);
    }
    
    .facility-item {
        text-align: center;
        padding: 2rem;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .facility-item:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
    }
    
    .facility-icon {
        font-size: 3rem;
        margin-bottom: 1rem;
    }
    
    .facility-item h4 {
        color: var(--primary);
        margin-bottom: 1rem;
    }
    
    .timeline {
        position: relative;
        max-width: 800px;
        margin: 0 auto;
    }
    
    .timeline::before {
        content: '';
        position: absolute;
        left: 50%;
        top: 0;
        bottom: 0;
        width: 2px;
        background: var(--primary);
        transform: translateX(-50%);
    }
    
    .timeline-item {
        position: relative;
        margin-bottom: 3rem;
        display: flex;
        align-items: center;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .timeline-item:nth-child(odd) {
        flex-direction: row;
    }
    
    .timeline-item:nth-child(even) {
        flex-direction: row-reverse;
    }
    
    .timeline-year {
        background: var(--primary);
        color: var(--primary-foreground);
        padding: 1rem 1.5rem;
        border-radius: var(--radius);
        font-weight: 700;
        font-size: 1.2rem;
        position: relative;
        z-index: 2;
        min-width: 80px;
        text-align: center;
    }
    
    .timeline-content {
        background: var(--card);
        padding: 1.5rem;
        border-radius: var(--radius);
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        flex: 1;
        margin: 0 2rem;
        transition: transform 0.3s ease;
    }
    
    .timeline-item:hover .timeline-content {
        transform: scale(1.02);
    }
    
    .timeline-content h4 {
        color: var(--primary);
        margin-bottom: 0.5rem;
    }
    
    .cta-content {
        text-align: center;
        max-width: 600px;
        margin: 0 auto;
    }
    
    .cta-content h2 {
        font-size: 2.5rem;
        margin-bottom: 1rem;
    }
    
    .cta-content p {
        font-size: 1.2rem;
        margin-bottom: 2rem;
        opacity: 0.9;
    }
    
    .cta-buttons {
        display: flex;
        gap: 1rem;
        justify-content: center;
        flex-wrap: wrap;
    }
    
    .cta-buttons .btn {
        padding: 1rem 2rem;
        font-size: 1.1rem;
        font-weight: 600;
    }
    
    /* Animation classes */
    .animate-in {
        animation: slideInUp 0.6s ease forwards;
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
    
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
    }
    
    /* Responsive Design */
    @media (max-width: 768px) {
        .story-container {
            grid-template-columns: 1fr;
            gap: 2rem;
        }
        
        .story-stats {
            grid-template-columns: 1fr 1fr;
        }
        
        .mission-vision {
            grid-template-columns: 1fr;
        }
        
        .certifications {
            grid-template-columns: 1fr;
            gap: 2rem;
        }
        
        .timeline::before {
            left: 20px;
        }
        
        .timeline-item {
            flex-direction: row !important;
            padding-left: 50px;
        }
        
        .timeline-item:nth-child(even) {
            flex-direction: row !important;
        }
        
        .timeline-year {
            position: absolute;
            left: 0;
            min-width: 60px;
            padding: 0.5rem;
            font-size: 1rem;
        }
        
        .timeline-content {
            margin: 0;
            margin-left: 1rem;
        }
        
        .cta-content h2 {
            font-size: 2rem;
        }
        
        .cta-buttons {
            flex-direction: column;
            align-items: center;
        }
        
        .cta-buttons .btn {
            width: 100%;
            max-width: 300px;
        }
    }
    
    @media (max-width: 480px) {
        .story-stats {
            grid-template-columns: 1fr;
        }
        
        .stat-number {
            font-size: 2rem;
        }
        
        .timeline-item {
            padding-left: 40px;
        }
        
        .timeline-year {
            min-width: 50px;
            font-size: 0.9rem;
        }
    }
`;
document.head.appendChild(aboutStyles);
