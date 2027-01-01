export function wrapGalleryIndex(index, length) {
  if (!Number.isInteger(index)) {
    throw new TypeError('Gallery index must be an integer');
  }
  if (!Number.isInteger(length) || length < 1) {
    throw new RangeError('Gallery length must be a positive integer');
  }
  return ((index % length) + length) % length;
}

export function formatGalleryCounter(index, length, labels) {
  const current = wrapGalleryIndex(index, length) + 1;
  return `${labels.photoLabel} ${current} ${labels.ofLabel} ${length}`;
}

export function initializeGalleryViewer(labels) {
  const dialog = document.querySelector('[data-photo-viewer]');
  const gallery = document.querySelector('.gallery-grid');

  if (!dialog || !gallery || typeof dialog.showModal !== 'function') {
    return;
  }

  const images = [...gallery.querySelectorAll('[data-gallery-image]')];
  const viewerImage = dialog.querySelector('[data-viewer-image]');
  const caption = dialog.querySelector('[data-viewer-caption]');
  const counter = dialog.querySelector('[data-viewer-count]');
  const closeButton = dialog.querySelector('[data-viewer-close]');
  const previousButton = dialog.querySelector('[data-viewer-previous]');
  const nextButton = dialog.querySelector('[data-viewer-next]');

  if (!images.length || !viewerImage || !caption || !counter || !closeButton || !previousButton || !nextButton) {
    return;
  }

  let currentIndex = 0;
  let activeTrigger = null;

  function updateViewer() {
    const thumbnail = images[currentIndex];
    const width = thumbnail.getAttribute('width');
    const height = thumbnail.getAttribute('height');

    viewerImage.src = thumbnail.currentSrc || thumbnail.src;
    viewerImage.alt = thumbnail.alt;
    caption.textContent = thumbnail.alt;
    counter.textContent = formatGalleryCounter(currentIndex, images.length, labels);

    if (width && height) {
      viewerImage.setAttribute('width', width);
      viewerImage.setAttribute('height', height);
    }
  }

  function openViewer(index, trigger) {
    if (dialog.open) {
      return;
    }

    currentIndex = wrapGalleryIndex(index, images.length);
    activeTrigger = trigger;
    updateViewer();
    document.body.classList.add('photo-viewer-open');
    dialog.showModal();
    closeButton.focus();
  }

  function closeViewer() {
    if (dialog.open) {
      dialog.close();
    }
  }

  function showAdjacent(direction) {
    currentIndex = wrapGalleryIndex(currentIndex + direction, images.length);
    updateViewer();
  }

  closeButton.setAttribute('aria-label', labels.closeLabel);
  previousButton.setAttribute('aria-label', labels.previousLabel);
  nextButton.setAttribute('aria-label', labels.nextLabel);

  images.forEach((image, index) => {
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'gallery-trigger';
    trigger.dataset.galleryTrigger = '';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', 'photo-viewer');
    trigger.setAttribute('aria-label', `${labels.viewLabel} ${index + 1} ${labels.ofLabel} ${images.length}: ${image.alt}`);
    image.before(trigger);
    trigger.append(image);
    trigger.addEventListener('click', () => openViewer(index, trigger));
  });

  closeButton.addEventListener('click', closeViewer);
  previousButton.addEventListener('click', () => showAdjacent(-1));
  nextButton.addEventListener('click', () => showAdjacent(1));

  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeViewer();
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      closeViewer();
    }
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showAdjacent(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      showAdjacent(1);
    }
  });

  dialog.addEventListener('close', () => {
    document.body.classList.remove('photo-viewer-open');
    activeTrigger?.focus();
    activeTrigger = null;
  });
}
