import { apiFetch } from '../lib/api';
import { supabase } from '../lib/supabaseClient';

export const apiService = {
  async getDictionary(searchQuery = '', selectedLetter = '', selectedCategory = 'All') {
    try {
      let data: any[] = [];
      if (supabase) {
        try {
          const { data: supaData } = await supabase.from('dictionary').select('*');
          if (Array.isArray(supaData) && supaData.length > 0) {
            data = supaData.map((d: any) => ({
              id: d.id,
              term: d.term,
              definition_en: d.definition || d.definition_en,
              explanation_ta: d.explanation_ta || '',
              category: d.category || 'Biotechnology',
              abbreviation: d.abbreviation || '',
            }));
          }
        } catch {}
      }

      if (!data.length) {
        data = await apiFetch<any[]>('/learning/dictionary/');
      }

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
