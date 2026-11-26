import { apiFetch } from '../lib/api';

export const apiService = {
  async getDictionary(searchQuery = '', selectedLetter = '', selectedCategory = 'All') {
    try {
      const data = await apiFetch<any[]>('/learning/dictionary/');
      if (!Array.isArray(data)) return [];
      return data.filter((item) => {
        const matchesSearch =
          !searchQuery ||
          item.term?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.definition_en?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.explanation_ta?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesLetter =
          !selectedLetter || item.term?.toUpperCase().startsWith(selectedLetter.toUpperCase());
        const matchesCategory =
          !selectedCategory ||
          selectedCategory === 'All' ||
          item.category?.toLowerCase() === selectedCategory.toLowerCase();
        return matchesSearch && matchesLetter && matchesCategory;
      });
    } catch {
      return [];
    }
  },
};

export default apiService;
