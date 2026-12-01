for (const link of document.querySelectorAll('a[data-download]')) {
  link.addEventListener('click', async event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.getAttribute('aria-busy') === 'true') return;

    const label = link.textContent;
    link.setAttribute('aria-busy', 'true');
    link.textContent = 'Preparando…';
    try {
      const response = await fetch(link.href);
      if (!response.ok) throw new Error('Imagem indisponível');
      const url = URL.createObjectURL(await response.blob());
      const download = document.createElement('a');
      download.href = url;
      download.download = link.dataset.download;
      download.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      window.location.assign(link.href);
    } finally {
      link.removeAttribute('aria-busy');
      link.textContent = label;
    }
  });
}
