// Aura Luxury Villas - Main Application Logic

// Global state holding villas, site variables, and admin status
window.villasState = {
  heroVideo: "",
  siteName: "",
  siteTagline: "",
  villas: []
};

// Current active filter
let currentFilter = "All";

// DOM Elements
const navbar = document.getElementById("navbar");
const filterBar = document.getElementById("filterBar");
const villasGrid = document.getElementById("villasGrid");
const heroTitle = document.getElementById("heroTitle");
const heroTagline = document.getElementById("heroTagline");
const heroVideoSource = document.getElementById("heroVideoSource");

// Modal Elements
const villaModal = document.getElementById("villaModal");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const modalMainImg = document.getElementById("modalMainImg");
const modalThumbsContainer = document.getElementById("modalThumbsContainer");
const modalLocation = document.getElementById("modalLocation");
const modalTitle = document.getElementById("modalTitle");
const modalPrice = document.getElementById("modalPrice");
const modalDesc = document.getElementById("modalDesc");
const modalSpecGuests = document.getElementById("modalSpecGuests");
const modalSpecBedrooms = document.getElementById("modalSpecBedrooms");
const modalSpecBathrooms = document.getElementById("modalSpecBathrooms");
const modalAmenitiesContainer = document.getElementById("modalAmenitiesContainer");
const bookingForm = document.getElementById("bookingForm");

// Initialize application
document.addEventListener("DOMContentLoaded", () => {
  initDataState();
  initScrollEffects();
  initRevealAnimations();
  renderFilters();
  renderVillas();
  setupModalEvents();
});

// Load state from local storage or fall back to default window seed data
function initDataState() {
  const savedState = localStorage.getItem("aura_villas_state");
  if (savedState) {
    try {
      window.villasState = JSON.parse(savedState);
    } catch (e) {
      console.error("Error parsing stored villas state, resetting.", e);
      window.villasState = { ...window.DEFAULT_VILLAS_DATA };
    }
  } else if (window.DEFAULT_VILLAS_DATA) {
    window.villasState = { ...window.DEFAULT_VILLAS_DATA };
    localStorage.setItem("aura_villas_state", JSON.stringify(window.villasState));
  }

  // Populate dynamic header text
  if (heroTitle && window.villasState.siteName) {
    heroTitle.textContent = window.villasState.siteName;
    heroTitle.setAttribute("data-field", "siteName");
  }
  if (heroTagline && window.villasState.siteTagline) {
    heroTagline.textContent = window.villasState.siteTagline;
    heroTagline.setAttribute("data-field", "siteTagline");
  }
  if (heroVideoSource && window.villasState.heroVideo) {
    // If background video is custom, reload player
    const sourceTag = heroVideoSource.querySelector("source");
    if (sourceTag && sourceTag.src !== window.villasState.heroVideo) {
      sourceTag.src = window.villasState.heroVideo;
      heroVideoSource.load();
      heroVideoSource.play().catch(err => console.log("Video autoplay blocked or pending interaction:", err));
    }
  }
}

// Navbar scroll effects (blur/background overlay on scroll)
function initScrollEffects() {
  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });
}

// Intersectional Observer for premium fade-up scroll animations
function initRevealAnimations() {
  const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active");
        observer.unobserve(entry.target); // Animate once
      }
    });
  };

  const revealObserver = new IntersectionObserver(revealCallback, {
    root: null,
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
  });

  document.querySelectorAll(".reveal").forEach(el => {
    revealObserver.observe(el);
  });
}

// Re-observe any newly generated content
function refreshRevealAnimations() {
  document.querySelectorAll(".reveal:not(.active)").forEach(el => {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });
    observer.observe(el);
  });
}

// Render Filter Bar Buttons Dynamically
function renderFilters() {
  if (!filterBar) return;
  
  // Extract all unique regions/countries
  const regions = new Set();
  window.villasState.villas.forEach(v => {
    if (v.region) regions.add(v.region);
  });

  let filterHTML = `<button class="filter-btn ${currentFilter === 'All' ? 'active' : ''}" data-filter="All">All</button>`;
  
  regions.forEach(region => {
    filterHTML += `<button class="filter-btn ${currentFilter === region ? 'active' : ''}" data-filter="${region}">${region}</button>`;
  });

  filterBar.innerHTML = filterHTML;

  // Add event listeners
  filterBar.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      // Toggle active states
      filterBar.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      
      currentFilter = e.target.getAttribute("data-filter");
      renderVillas();
    });
  });
}

// Render Villa Portfolio Cards Grid
function renderVillas() {
  if (!villasGrid) return;

  const filteredVillas = currentFilter === "All" 
    ? window.villasState.villas 
    : window.villasState.villas.filter(v => v.region === currentFilter);

  if (filteredVillas.length === 0) {
    villasGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 4rem 0; color: var(--color-text-muted);">
        <p class="font-luxury" style="font-size: 1.2rem; margin-bottom: 1rem;">No Sanctuaries Found</p>
        <p>Login as Administrator to add properties to this list.</p>
      </div>
    `;
    return;
  }

  let gridHTML = "";
  filteredVillas.forEach(villa => {
    // Generate amenities text summary
    const amenitiesSnippet = villa.amenities ? villa.amenities.slice(0, 3).join(" &bull; ") : "";

    gridHTML += `
      <div class="villa-card reveal" id="card-${villa.id}">
        <!-- Delete Button (Only displayed in Admin Edit Mode) -->
        <button class="delete-villa-btn" data-id="${villa.id}" title="Delete Property">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
        </button>

        <div class="villa-image-container" data-id="${villa.id}">
          <img src="${villa.heroImage || 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=600&q=80'}" alt="${villa.title}" class="villa-img">
          <span class="villa-price-tag" data-id="${villa.id}" data-field="price">${villa.price}</span>
        </div>
        
        <div class="villa-details">
          <span class="villa-location" data-id="${villa.id}" data-field="location">${villa.location}</span>
          <h3 class="villa-title" data-id="${villa.id}" data-field="title">${villa.title}</h3>
          <p class="villa-desc-preview" data-id="${villa.id}" data-field="description">${villa.description}</p>
          
          <div class="villa-specs">
            <div class="spec-item">
              <svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
              <span data-id="${villa.id}" data-field="guests">${villa.guests}</span> Guests
            </div>
            <div class="spec-item">
              <svg viewBox="0 0 24 24"><path d="M7 13c1.66 0 3-1.34 3-3S8.66 7 7 7s-3 1.34-3 3 1.34 3 3 3zm10-6c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zm-9 7c-2.33 0-7 1.17-7 3.5V20h14v-2.5c0-2.33-4.67-3.5-7-3.5zm9 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V20h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
              <span data-id="${villa.id}" data-field="bedrooms">${villa.bedrooms}</span> Bedrooms
            </div>
          </div>
          
          <button class="btn-card" onclick="openVillaModal('${villa.id}')">
            Explore Sanctuary 
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>
        </div>
      </div>
    `;
  });

  villasGrid.innerHTML = gridHTML;
  
  // Set contenteditable and highlight classes if visual editing is active
  if (window.adminEditingActive) {
    window.enableVisualEditing();
  }

  // Set up delete handlers for cards (triggers from admin.js logic if clicked)
  villasGrid.querySelectorAll(".delete-villa-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.getAttribute("data-id");
      if (confirm(`Are you sure you want to remove this property listing?`)) {
        window.deleteVilla(id);
      }
    });
  });

  // Setup click triggers on image containers for updating images (when visual editor active)
  villasGrid.querySelectorAll(".villa-image-container").forEach(container => {
    container.addEventListener("click", (e) => {
      if (!window.adminEditingActive) return; // Do nothing if normal mode
      e.stopPropagation();
      
      const id = container.getAttribute("data-id");
      window.promptImageUpdate(id, "heroImage", container.querySelector(".villa-img"));
    });
  });

  // Trigger animations
  refreshRevealAnimations();
}

// Setup Event Listeners for Closing Detail Modals
function setupModalEvents() {
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeVillaModal);
  }
  
  // Close Modal on clicking background
  window.addEventListener("click", (e) => {
    if (e.target === villaModal) {
      closeVillaModal();
    }
  });

  // Booking submit toast notification placeholder
  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      closeVillaModal();
      window.showToast("Inquiry submitted! Our luxury concierge team will call you shortly.");
      bookingForm.reset();
    });
  }
}

// Open Villa Modal Overlay
function openVillaModal(id) {
  // Find villa
  const villa = window.villasState.villas.find(v => v.id === id);
  if (!villa) return;

  // Set visual properties
  modalLocation.textContent = villa.location;
  modalTitle.textContent = villa.title;
  modalPrice.textContent = villa.price;
  modalDesc.textContent = villa.description;
  modalSpecGuests.textContent = villa.guests;
  modalSpecBedrooms.textContent = villa.bedrooms;
  modalSpecBathrooms.textContent = villa.bathrooms || villa.bedrooms + 1; // Fallback math if not present

  // Visual editing integration inside modal
  if (window.adminEditingActive) {
    modalLocation.setAttribute("contenteditable", "true");
    modalLocation.setAttribute("data-id", villa.id);
    modalLocation.setAttribute("data-field", "location");

    modalTitle.setAttribute("contenteditable", "true");
    modalTitle.setAttribute("data-id", villa.id);
    modalTitle.setAttribute("data-field", "title");

    modalPrice.setAttribute("contenteditable", "true");
    modalPrice.setAttribute("data-id", villa.id);
    modalPrice.setAttribute("data-field", "price");

    modalDesc.setAttribute("contenteditable", "true");
    modalDesc.setAttribute("data-id", villa.id);
    modalDesc.setAttribute("data-field", "description");

    modalSpecGuests.setAttribute("contenteditable", "true");
    modalSpecGuests.setAttribute("data-id", villa.id);
    modalSpecGuests.setAttribute("data-field", "guests");

    modalSpecBedrooms.setAttribute("contenteditable", "true");
    modalSpecBedrooms.setAttribute("data-id", villa.id);
    modalSpecBedrooms.setAttribute("data-field", "bedrooms");

    modalSpecBathrooms.setAttribute("contenteditable", "true");
    modalSpecBathrooms.setAttribute("data-id", villa.id);
    modalSpecBathrooms.setAttribute("data-field", "bathrooms");

    // Add inline blur checks
    const editableElements = [modalLocation, modalTitle, modalPrice, modalDesc, modalSpecGuests, modalSpecBedrooms, modalSpecBathrooms];
    editableElements.forEach(el => {
      el.addEventListener("blur", () => {
        window.saveInlineEdit(el);
      });
    });
  } else {
    // Clean states
    [modalLocation, modalTitle, modalPrice, modalDesc, modalSpecGuests, modalSpecBedrooms, modalSpecBathrooms].forEach(el => {
      el.removeAttribute("contenteditable");
      el.removeAttribute("data-id");
      el.removeAttribute("data-field");
    });
  }

  // Load Main Image
  modalMainImg.src = villa.heroImage || "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80";
  
  // Set image clicking edit options inside modal
  modalMainImg.onclick = (e) => {
    if (!window.adminEditingActive) return;
    e.stopPropagation();
    window.promptImageUpdate(villa.id, "heroImage", modalMainImg);
  };

  // Render Thumbnails
  let thumbsHTML = "";
  // Ensure gallery has items
  const gallery = (villa.gallery && villa.gallery.length > 0) ? villa.gallery : [villa.heroImage];
  
  gallery.forEach((imgUrl, index) => {
    thumbsHTML += `
      <div class="thumb-item ${index === 0 ? 'active' : ''}" data-index="${index}">
        <img src="${imgUrl}" alt="Thumb ${index + 1}" class="thumb-img">
      </div>
    `;
  });
  modalThumbsContainer.innerHTML = thumbsHTML;

  // Add click events to thumbnails
  modalThumbsContainer.querySelectorAll(".thumb-item").forEach(thumb => {
    thumb.addEventListener("click", () => {
      modalThumbsContainer.querySelectorAll(".thumb-item").forEach(t => t.classList.remove("active"));
      thumb.classList.add("active");
      
      const index = parseInt(thumb.getAttribute("data-index"));
      modalMainImg.src = gallery[index];
    });

    // If edit mode is enabled, double click thumbnails to update their URL
    thumb.addEventListener("dblclick", (e) => {
      if (!window.adminEditingActive) return;
      e.stopPropagation();
      const index = parseInt(thumb.getAttribute("data-index"));
      
      const newUrl = prompt(`Enter new image URL for gallery photo #${index + 1}:`, gallery[index]);
      if (newUrl !== null && newUrl.trim() !== "") {
        gallery[index] = newUrl.trim();
        villa.gallery = gallery;
        localStorage.setItem("aura_villas_state", JSON.stringify(window.villasState));
        thumb.querySelector(".thumb-img").src = newUrl;
        if (thumb.classList.contains("active")) {
          modalMainImg.src = newUrl;
        }
        window.showToast("Gallery image link updated locally!");
      }
    });
  });

  // Render Amenities checklist
  let amenitiesHTML = "";
  if (villa.amenities) {
    villa.amenities.forEach(amenity => {
      amenitiesHTML += `<div class="amenity-bullet">${amenity}</div>`;
    });
  }
  modalAmenitiesContainer.innerHTML = amenitiesHTML;

  // Display Modal
  villaModal.classList.add("active");
  document.body.style.overflow = "hidden"; // Prevent scrolling behind modal
}

// Close Villa Modal Overlay
function closeVillaModal() {
  villaModal.classList.remove("active");
  document.body.style.overflow = ""; // Re-enable scrolling
}
