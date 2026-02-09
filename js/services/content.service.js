// js/services/content.service.js
import { db } from '../config/firebase.js';
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  updateDoc,
  deleteDoc,
  doc,
  orderBy
} from "https://www.gstatic.com/firebasejs/12.9.0/firebase-firestore.js";
import { normalizeContent } from '../utils/normalize.js';

const COLLECTION = 'content';

export const contentService = {

  // CREATE
  async create(userId, data, categoryId, type = 'note') {
    const normalized = normalizeContent(data, type, categoryId, userId);
    return addDoc(collection(db, COLLECTION), normalized);
  },

  // READ
  async getContentByCategory(userId, categoryId) {
    const q = query(
      collection(db, COLLECTION),
      where('userId', '==', userId),
      where('categoryId', '==', categoryId),
      orderBy('createdAt', 'desc')
    );

    const snap = await getDocs(q);
    return snap.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));
  },

  // UPDATE
  async update(contentId, updates) {
    return updateDoc(doc(db, COLLECTION, contentId), {
      ...updates,
      updatedAt: Date.now()
    });
  },

  // MOVE
  async move(contentId, newCategoryId) {
    return updateDoc(doc(db, COLLECTION, contentId), {
      categoryId: newCategoryId,
      updatedAt: Date.now()
    });
  },

  // DELETE
  async remove(contentId) {
    return deleteDoc(doc(db, COLLECTION, contentId));
  }
};
