import { useState, useEffect } from 'react';
import { subscribeCategories } from './firestore';
import { DEFAULT_CATEGORIES, MACRO_CATEGORIES } from './categories';

export function useCategories() {
  const [customCategories, setCustomCategories] = useState([]);

  useEffect(() => {
    const unsubscribe = subscribeCategories((data) => {
      setCustomCategories(data);
    });
    return () => unsubscribe();
  }, []);

  const categories = [...DEFAULT_CATEGORIES, ...customCategories];

  const getCategoryById = (id) => categories.find(c => c.id === id);
  const getCategoriesByType = (type) => categories.filter(c => c.type === type);
  const getCategoriesByMacro = (macroId) => categories.filter(c => c.macro === macroId);

  return {
    categories,
    customCategories,
    getCategoryById,
    getCategoriesByType,
    getCategoriesByMacro,
    MACRO_CATEGORIES
  };
}
