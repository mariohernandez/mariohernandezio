// Demo controls only. The theming itself is pure CSS: this script just
// flips one attribute on <html> and one class on the band.

const root = document.documentElement;
const controls = document.querySelector('.demo-controls');
const band = document.querySelector('[data-band]');

// Which primitive each brand's --color-primary-strong points at.
// Mirrors the brand blocks in styles.css, for the trace readout only.
const primaryStrong = {
  'brand-a': '--blue-900',
  'brand-b': '--emerald-900',
  'brand-c': '--plum-900',
};

function setBrand(brand) {
  root.dataset.theme = brand;

  for (const el of document.querySelectorAll('[data-brand-label]')) {
    el.textContent = brand;
  }
  for (const el of document.querySelectorAll('[data-trace-primitive]')) {
    el.textContent = primaryStrong[brand];
  }

  // Read the resolved value straight from the cascade.
  const hex = getComputedStyle(root)
    .getPropertyValue('--color-primary-strong')
    .trim();
  for (const el of document.querySelectorAll('[data-trace-hex]')) {
    el.textContent = hex;
  }
}

function setBand(context) {
  band.classList.toggle('theme--dark', context === 'dark');
  band.classList.toggle('theme--light', context === 'light');
}

controls.addEventListener('change', (event) => {
  const { name, value } = event.target;
  if (name === 'brand') setBrand(value);
  if (name === 'band') setBand(value);
});

// Sync with whatever is checked on load (browsers can restore form state).
setBrand(controls.elements.brand.value);
setBand(controls.elements.band.value);
