// Dark/Light Theme Toggle System
// Compatible with next-themes approach

class ThemeManager {
  constructor() {
    this.theme = this.getTheme();
    this.init();
  }

  init() {
    // Apply theme on load
    this.applyTheme(this.theme);
    
    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', (e) => {
      if (this.theme === 'system') {
        this.applyTheme('system');
      }
    });
  }

  getTheme() {
    const stored = localStorage.getItem('theme');
    return stored || 'system';
  }

  setTheme(newTheme) {
    this.theme = newTheme;
    localStorage.setItem('theme', newTheme);
    this.applyTheme(newTheme);
    
    // Trigger custom event
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: newTheme } }));
  }

  applyTheme(theme) {
    const root = document.documentElement;
    
    // Remove existing theme classes
    root.classList.remove('light', 'dark');
    
    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }

  toggle() {
    const themes = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(this.theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    this.setTheme(themes[nextIndex]);
  }
}

// Initialize theme manager
const themeManager = new ThemeManager();

// Expose globally
window.themeManager = themeManager;

// Theme toggle button component
function createThemeToggle() {
  const button = document.createElement('button');
  button.className = 'theme-toggle-btn';
  button.innerHTML = `
    <svg class="sun-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="5"/>
      <line x1="12" y1="1" x2="12" y2="3"/>
      <line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1" y1="12" x2="3" y2="12"/>
      <line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
    <svg class="moon-icon hidden" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>
  `;
  
  button.addEventListener('click', () => {
    themeManager.toggle();
  });
  
  // Update icon based on theme
  window.addEventListener('themechange', (e) => {
    updateThemeIcon(button, e.detail.theme);
  });
  
  updateThemeIcon(button, themeManager.theme);
  
  return button;
}

function updateThemeIcon(button, theme) {
  const sunIcon = button.querySelector('.sun-icon');
  const moonIcon = button.querySelector('.moon-icon');
  
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  if (isDark) {
    sunIcon.classList.add('hidden');
    moonIcon.classList.remove('hidden');
  } else {
    sunIcon.classList.remove('hidden');
    moonIcon.classList.add('hidden');
  }
}

// Auto-add theme toggle to page
document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('header, .navbar, nav');
  if (header) {
    const toggle = createThemeToggle();
    toggle.style.cssText = 'margin-left: auto; padding: 8px; border: none; background: transparent; cursor: pointer;';
    header.appendChild(toggle);
  }
});
