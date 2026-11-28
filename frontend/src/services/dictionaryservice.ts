// src/services/dictionaryService.ts
import { supabase } from '../lib/supabaseClient';

export type DictionaryEntry = {
    id: string;
    term: string;
    definition: string;
    created_by?: string;
    created_at: string;
};

// ---- READ -------------------------------------------------
export const listDictionary = async (): Promise<DictionaryEntry[]> => {
    const { data, error } = await supabase.from('dictionary').select('*');
    if (error) throw error;
    return data as DictionaryEntry[];
};

// ---- CREATE ------------------------------------------------
export const createEntry = async (
    term: string,
    definition: string,
    userId: string
) => {
    const { data, error } = await supabase
        .from('dictionary')
        .insert({ term, definition, created_by: userId })
        .single();
    if (error) throw error;
    return data as DictionaryEntry;
};

// ---- UPDATE ------------------------------------------------
export const updateEntry = async (
    id: string,
    updates: Partial<DictionaryEntry>,
    userId: string
) => {
    const { data, error } = await supabase
        .from('dictionary')
        .update({ ...updates, created_by: userId })
        .eq('id', id)
        .single();
    if (error) throw error;
    return data as DictionaryEntry;
};

// ---- DELETE ------------------------------------------------
export const deleteEntry = async (id: string) => {
    const { error } = await supabase.from('dictionary').delete().eq('id', id);
    if (error) throw error;
};