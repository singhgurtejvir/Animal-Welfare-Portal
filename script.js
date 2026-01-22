document.addEventListener('DOMContentLoaded', function() {
    // Mobile sidebar toggle
    const sidebar = document.querySelector('.sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebarClose = document.getElementById('sidebarClose');
    const mainContent = document.querySelector('.main-content') || document.querySelector('main');
    
    // Create collapse toggle button if it doesn't exist
    if (sidebar && !document.querySelector('.collapse-toggle')) {
        const collapseToggle = document.createElement('button');
        collapseToggle.innerHTML = '<i class="fas fa-chevron-left"></i>';
        collapseToggle.className = 'collapse-toggle';
        collapseToggle.setAttribute('aria-label', 'Collapse sidebar');
        sidebar.appendChild(collapseToggle);
        
        // Toggle sidebar collapse
        collapseToggle.addEventListener('click', function() {
            sidebar.classList.toggle('collapsed');
            document.body.classList.toggle('sidebar-collapsed');
            
            // Change icon based on state
            const icon = collapseToggle.querySelector('i');
            if (sidebar.classList.contains('collapsed')) {
                icon.classList.remove('fa-chevron-left');
                icon.classList.add('fa-chevron-right');
            } else {
                icon.classList.remove('fa-chevron-right');
                icon.classList.add('fa-chevron-left');
            }
        });
    }
    
    // Mobile toggle functionality
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }
    
    if (sidebarClose) {
        sidebarClose.addEventListener('click', function() {
            sidebar.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
    
    updateAuthButtons();

    // Close sidebar when clicking outside
    document.addEventListener('click', function(e) {
        if (!sidebar.contains(e.target) && e.target !== sidebarToggle) {
            sidebar.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    // Update auth buttons if user is logged in
    const authButtons = document.getElementById('authButtons');
    const currentUser = getCurrentUser(); // Implement this function in auth.js
    
    if (currentUser) {
        authButtons.innerHTML = `
            <span class="user-email">${currentUser.email}</span>
            <button onclick="handleLogout()" class="auth-btn">Logout</button>
        `;
    }
    
    // Pet card hover effect
    const petCards = document.querySelectorAll('.pet-card');
    petCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-0.5rem)';
            this.style.boxShadow = 'var(--shadow-lg)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = 'var(--shadow-md)';
        });
    });
    
    // Feature card hover effect
    const featureCards = document.querySelectorAll('.feature-card');
    featureCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-0.5rem)';
            this.style.boxShadow = 'var(--shadow-lg)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = 'var(--shadow-md)';
        });
    });

    const themeToggle = document.getElementById('themeToggle');
    const html = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Check for saved theme preference or use system preference
    const currentTheme = localStorage.getItem('theme') || 
                        (prefersDark.matches ? 'dark' : 'light');
    
    // Apply the current theme
    html.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);
    
    // Toggle theme on button click
    themeToggle.addEventListener('click', function() {
        const currentTheme = html.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        html.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
        
        // Add transition class to body for smooth theme change
        document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    });
    
    // Update the theme toggle icon
    function updateThemeIcon(theme) {
        const icon = themeToggle.querySelector('i');
        if (theme === 'dark') {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        } else {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        }
    }
    
    // Watch for system theme changes
    prefersDark.addEventListener('change', e => {
        if (!localStorage.getItem('theme')) {
            const newTheme = e.matches ? 'dark' : 'light';
            html.setAttribute('data-theme', newTheme);
            updateThemeIcon(newTheme);
        }
    });
});

function getCurrentUser() {
    return JSON.parse(sessionStorage.getItem("currentUser"));
}

function updateAuthButtons() {
    const authButtons = document.getElementById('authButtons');
    // --- Add this check ---
    if (!authButtons) {
        // If the element doesn't exist on this page, simply exit the function.
        console.log("Auth buttons element not found on this page."); // Optional log message
        return;
    }

    const currentUser = getCurrentUser();

    if (currentUser) {
        authButtons.innerHTML = `
            <span class="user-email">${currentUser.email}</span>
            <button onclick="handleLogout()" class="auth-btn">Logout</button>
        `;
    } else {
        authButtons.innerHTML = `
            <a href="login.html" class="auth-btn">Login</a>
            <a href="signup.html" class="auth-btn primary">Sign Up</a>
        `;
    }
}

function handleLogout() {
    logout(); // This should call the logout function from auth.js
    updateAuthButtons();
    window.location.reload();
}

// Search functionality
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');

if (searchForm) {
  searchForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const searchTerm = searchInput.value.toLowerCase();
    filterPetCards(searchTerm);
  });

  searchInput.addEventListener('input', function() {
    const searchTerm = searchInput.value.toLowerCase();
    filterPetCards(searchTerm);
  });
}

function filterPetCards(searchTerm) {
  document.querySelectorAll('.card').forEach(card => {
    const petType = card.getAttribute('data-pet').toLowerCase();
    const petName = card.querySelector('h3').textContent.toLowerCase();
    const petInfo = card.querySelector('.care-info').textContent.toLowerCase();
    
    const isVisible = petType.includes(searchTerm) || 
                     petName.includes(searchTerm) || 
                     petInfo.includes(searchTerm);
    
    card.style.display = isVisible ? 'block' : 'none';
  });
}
function logout() {
    sessionStorage.removeItem("currentUser");
  }