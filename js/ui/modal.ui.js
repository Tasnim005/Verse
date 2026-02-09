// js/ui/modal.ui.js

import { contentService } from '../services/content.service.js';
import { categoryService } from '../services/category.service.js';
import { contentUI } from './content.ui.js';

export const modalUI = {

  /* ======================================================
     SAVE / EDIT QUOTE MODAL
  ====================================================== */
  showSaveModal(defaultCategoryId, editData = null) {
    const overlay = document.getElementById('modal-overlay');
    overlay.classList.remove('hidden');

    const contentInput = document.getElementById('content-input');
    const attributionInput = document.getElementById('attribution-input');
    const confirmBtn = document.getElementById('confirm-save');
    const closeBtn = document.getElementById('close-modal');

    // ---- reset or populate inputs ----
    contentInput.value = editData?.text || '';
    attributionInput.value = editData?.attribution || '';

    // ---- remove stale handlers ----
    confirmBtn.onclick = null;

    confirmBtn.onclick = async () => {
      const text = contentInput.value.trim();
      const attribution = attributionInput.value.trim();

      if (!text) {
        alert('Content cannot be empty');
        return;
      }

      const userId = window.currentUser.uid;
      const data = { text, attribution };

      if (editData?.id) {
        await contentService.update(editData.id, data);
      } else {
        await contentService.create(userId, data, defaultCategoryId);
      }

      this.hideSaveModal();
      contentUI.renderFeed(userId, defaultCategoryId);
    };

    // ---- close handlers ----
    overlay.onclick = () => this.hideSaveModal();
    closeBtn.onclick = () => this.hideSaveModal();
  },

  hideSaveModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
  },

  /* ======================================================
     CATEGORY PICKER MODAL
  ====================================================== */
  async openCategoryPicker(userId, onSelect) {
    const modal = document.getElementById('category-picker-modal');
    modal.classList.remove('hidden');

    const list = document.getElementById('category-picker-list');
    const createBtn = document.getElementById('create-category-btn');
    const closeBtn = document.getElementById('close-category-picker');
    const input = document.getElementById('new-category-name');

    // ---- reset UI ----
    list.innerHTML = '';
    input.value = '';

    const categories = await categoryService.getAll(userId);

    categories.forEach(cat => {
      const li = document.createElement('li');
      li.textContent = cat.name;
      li.dataset.id = cat.id;

      li.onclick = () => {
        this.hideCategoryPicker();
        onSelect(cat.id);
      };

      list.appendChild(li);
    });

    // ---- remove stale handlers ----
    createBtn.onclick = null;

    createBtn.onclick = async () => {
      const name = input.value.trim();
      if (!name) return;

      const newCat = await categoryService.create(userId, name);
      input.value = '';

      this.hideCategoryPicker();
      onSelect(newCat.id);
    };

    // ---- close handlers ----
    modal.onclick = () => this.hideCategoryPicker();
    closeBtn.onclick = () => this.hideCategoryPicker();
  },

  hideCategoryPicker() {
    document.getElementById('category-picker-modal').classList.add('hidden');
  }
};
