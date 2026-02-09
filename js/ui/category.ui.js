// js/ui/category.ui.js
import { categoryService } from '../services/category.service.js';
import { buildCategoryTree } from '../utils/category.utils.js';
import { contentUI } from './content.ui.js';
import { auth } from '../config/firebase.js';

export const categoryUI = {
    init() {
        const list = document.getElementById('category-list');

        // Category click
        list.addEventListener('click', (e) => {
            const row = e.target.closest('.category-row');
            if (!row || e.target.classList.contains('rename-btn')) return;

            const item = row.parentElement;
            const catId = item.dataset.id;
            const catName = row.querySelector('.category-name').innerText;

            document.querySelectorAll('.category-item').forEach(el => el.classList.remove('active'));
            item.classList.add('active');
            document.getElementById('current-category-title').innerText = catName;

            const uid = auth.currentUser?.uid;
            if (uid) contentUI.renderFeed(uid, catId);
        });

        // Rename button
        list.addEventListener('click', (e) => {
            if (!e.target.classList.contains('rename-btn')) return;

            const row = e.target.closest('.category-row');
            const nameSpan = row.querySelector('.category-name');
            const catId = row.parentElement.dataset.id;

            this.enableInlineRename(nameSpan, catId);
        });
    },

    async renderSidebar(userId) {
        const list = document.getElementById('category-list');
        const categories = await categoryService.getAll(userId);
        const tree = buildCategoryTree(categories);

        list.innerHTML = '';
        this.renderTree(tree, list);
        this.selectDefaultCategory();
    },

    renderTree(nodes, container) {
        nodes.forEach(node => {
            const li = document.createElement('li');
            li.className = 'category-item';
            li.dataset.id = node.id;

            li.innerHTML = `
                <div class="category-row">
                    <span class="folder-icon">📁</span>
                    <span class="category-name">${node.name}</span>
                    <button class="rename-btn">✏️</button>
                </div>
            `;

            if (node.children?.length) {
                const ul = document.createElement('ul');
                this.renderTree(node.children, ul);
                li.appendChild(ul);
            }

            container.appendChild(li);
        });
    },

    enableInlineRename(nameSpan, catId) {
        const oldName = nameSpan.innerText;
        const input = document.createElement('input');
        input.type = 'text';
        input.value = oldName;
        input.className = 'rename-input';

        nameSpan.replaceWith(input);
        input.focus();
        input.select();

        const commit = async () => {
            const newName = input.value.trim();
            if (!newName || newName === oldName) {
                input.replaceWith(nameSpan);
                return;
            }

            try {
                await categoryService.rename(catId, newName);
                nameSpan.innerText = newName;
            } catch (err) {
                console.error('Rename failed', err);
            }
            input.replaceWith(nameSpan);
        };

        input.addEventListener('blur', commit);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') input.replaceWith(nameSpan);
        });
    },

    selectDefaultCategory() {
        document.querySelector('.category-name')?.closest('.category-row')?.click();
    }
};
