/* Material Symbols Outlined, Google. See assets/material-symbols-LICENSE.txt. */
window.materialIcon = (name, size) =>
  `<span class="material-icon" aria-hidden="true"${size ? ` style="--icon-size:${size}px"` : ''}>${name}</span>`;
