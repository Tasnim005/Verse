import { auth, onAuthStateChanged } from './config/firebase.js';
import { signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { categoryService } from './services/category.service.js';
import { homeUI } from './ui/home.ui.js';
import { categoryUI } from './ui/category.ui.js';
import { modalUI } from './ui/modal.ui.js';
import { contentUI } from './ui/content.ui.js';

window.currentUser = null;

categoryUI.init();

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = 'login.html';
    return;
  }

  window.currentUser = user;
  
  document.getElementById('user-email').innerText = user.email;
  document.getElementById('user-email').classList.remove('hidden');
  document.getElementById('login-btn').classList.add('hidden');
  document.getElementById('logout-btn').classList.remove('hidden');

  const profile = document.getElementById('profile');
  const avatar = document.getElementById('avatar');
  const authControls = document.getElementById('auth-controls');

  avatar.textContent = user.email[0];
  profile.addEventListener('click', (e) => {
    e.stopPropagation();
    authControls.style.display = 'flex';
  });

  document.addEventListener('click', () => {
    authControls.style.display = 'none';
  });


  await ensureUnsortedCategory(user.uid);
  homeUI.init(user);
});

async function ensureUnsortedCategory(userId) {
  const categories = await categoryService.getAll(userId);
  if (!categories.some(c => c.name.toLowerCase() === 'unsorted')) {
    await categoryService.create(userId, 'Unsorted');
  }
}

document.getElementById('logout-btn').addEventListener('click', async () => {
  await signOut(auth);
  window.location.href = 'login.html';
});


document.getElementById('add-category-btn').addEventListener('click', async () => {
  if (!window.currentUser) return;

  const name = prompt('Enter category name');
  if (!name) return;

  await categoryService.create(window.currentUser.uid, name);
  await categoryUI.renderSidebar(window.currentUser.uid);
});


document.getElementById('global-save-btn').addEventListener('click', () => {
  if (!window.currentUser) return alert('Please sign in');

  const active = document.querySelector('.category-item.active');
  if (!active) return alert('Select a category first');

  modalUI.showSaveModal(active.dataset.id);
});

document.addEventListener('click', async (e) => {
  if (e.target.id !== 'confirm-save') return;

  const text = document.getElementById('content-input').value.trim();
  if (!text) return;

  const catId = document.querySelector('.category-item.active')?.dataset.id;
  if (!catId) return;

  await contentUI.saveContent(
    window.currentUser.uid,
    { text },
    catId
  );

  modalUI.hideModal();
  contentUI.renderFeed(window.currentUser.uid, catId);
});


document.getElementById('load-image').addEventListener('click', () => contentUI.loadRandomBackground());
