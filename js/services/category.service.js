// category.service.js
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

const COLLECTION = 'categories';

export const categoryService = {

  async create(userId, name, parentId = null) {
    return addDoc(collection(db, COLLECTION), {
      userId,
      name: name.trim(),
      parentId,
      createdAt: Date.now()
    });
  },

  async getAll(userId) {
    const q = query(
      collection(db, COLLECTION),
      where('userId', '==', userId),
      orderBy('createdAt', 'asc')
    );

    const snap = await getDocs(q);
    return snap.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));
  },

  async rename(categoryId, newName) {
    return updateDoc(
      doc(db, COLLECTION, categoryId),
      { name: newName.trim() }
    );
  },

  async remove(categoryId) {
    return deleteDoc(doc(db, COLLECTION, categoryId));
  }
};
