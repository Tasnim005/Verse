// js/ui/content.ui.js
import { contentService } from '../services/content.service.js';
import { modalUI } from './modal.ui.js';

export const contentUI = {

  // Fetch a random image from Pixabay
  async fetchRandomImage() {
    const randomQueryArr = [
      'sunrise',
      'sunset',
      'night',
      'sea',
      'mountain',
      'autumn',
      'trees',
      'snow+mountain',
      'galaxy'
    ];

    const randomQuery =
      randomQueryArr[Math.floor(Math.random() * randomQueryArr.length)];

    try {
      const response = await fetch(
        `https://pixabay.com/api/?key=28972326-d4e9a2250d64e5c4a680ac22c&q=${randomQuery}&image_type=photo&per_page=50`
      );

      const data = await response.json();
      if (!data.hits?.length) return null;

      const randomIndex = Math.floor(Math.random() * data.hits.length);
      return data.hits[randomIndex].largeImageURL;

    } catch (error) {
      console.error('Error fetching random image:', error);
      return null;
    }
  },

  // Load background image ONLY when user clicks 🖼️
  async loadRandomBackground() {
    const cards = document.querySelectorAll('.content-card');

    for (const card of cards) {
      const imageUrl = await this.fetchRandomImage();
      if (!imageUrl) continue;

      card.style.backgroundImage = `url("${imageUrl}")`;
      card.children[0].style.color = '#fff';
      card.children[1].style.color = '#ffb703';
    }
  },

  // Render content only (no image logic here)
  async renderFeed(userId, categoryId) {
    const feed = document.getElementById('content-feed');
    feed.innerHTML = '';

    try {
      const items = await contentService.getContentByCategory(
        userId,
        categoryId
      );

      if (!items.length) {
        feed.innerHTML = '<p class="empty-msg">No content yet.</p>';
        return;
      }

      items.forEach(item => {
        const card = document.createElement('div');
        card.className = 'content-card';
        card.dataset.id = item.id;

        card.innerHTML = `
          <p class="content-text">${item.text}</p>
          <small class="content-attribution">${item.attribution || ''}</small>
          <div class="content-actions">
            <button class="edit-btn">✏️</button>
            <button class="move-btn">📁</button>
            <button class="copy-btn">📄</button>
            <button class="delete-btn">🗑️</button>
          </div>
        `;

        // DELETE
        card.querySelector('.delete-btn').addEventListener('click', async () => {
          if (!confirm('Delete this content?')) return;
          await contentService.remove(item.id);
          this.renderFeed(userId, categoryId);
        });

        // EDIT
        card.querySelector('.edit-btn').addEventListener('click', () => {
          this.editContent(item, userId, categoryId);
        });

        // MOVE
        card.querySelector('.move-btn').addEventListener('click', () => {
          modalUI.openCategoryPicker(userId, async (catId) => {
            await contentService.move(item.id, catId);
            this.renderFeed(userId, categoryId);
          });
        });

        // COPY
        card.querySelector('.copy-btn').addEventListener('click', () => {
          modalUI.openCategoryPicker(userId, async (targetCatId) => {
            await contentService.create(
              userId,
              { text: item.text, attribution: item.attribution },
              targetCatId,
              item.type
            );
          });
        });

        feed.appendChild(card);
      });

    } catch (err) {
      console.error('Error loading content:', err);
      feed.innerHTML = '<p class="error-msg">Failed to load content.</p>';
    }
  },

  // Inline edit handler
  async editContent(item) {
    const card = document.querySelector(
      `.content-card[data-id="${item.id}"]`
    );
    if (!card) return;

    const textEl = card.querySelector('.content-text');

    const textarea = document.createElement('textarea');
    textarea.value = item.text;
    textarea.className = 'edit-textarea';

    textEl.replaceWith(textarea);
    textarea.focus();

    const commit = async () => {
      const newText = textarea.value.trim();
      if (!newText || newText === item.text) {
        textarea.replaceWith(textEl);
        return;
      }

      await contentService.update(item.id, { text: newText });
      item.text = newText;
      textEl.textContent = newText;
      textarea.replaceWith(textEl);
    };

    textarea.addEventListener('blur', commit);
    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') commit();
      if (e.key === 'Escape') textarea.replaceWith(textEl);
    });
  },

  async saveContent(userId, data, categoryId) {
    await contentService.create(userId, data, categoryId);
  }
};
