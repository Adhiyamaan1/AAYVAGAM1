// src/services/learningResourcesService.ts
import { supabase } from '../lib/supabaseClient';

export type LearningResource = {
    id: string;
    title: string;
    url: string;
    category?: string;
    added_by?: string;
    added_at: string;
};

// READ
export const listResources = async (): Promise<LearningResource[]> => {
    const { data, error } = await supabase.from('learning_resources').select('*');
    if (error) throw error;
    return data as LearningResource[];
};

// CREATE
export const createResource = async (
    title: string,
    url: string,
    category: string,
    userId: string
) => {
    const { data, error } = await supabase
        .from('learning_resources')
        .insert({ title, url, category, added_by: userId })
        .single();
    if (error) throw error;
    return data as LearningResource;
};

// UPDATE
export const updateResource = async (
    id: string,
    updates: Partial<LearningResource>,
    userId: string
) => {
    const { data, error } = await supabase
        .from('learning_resources')
        .update({ ...updates, added_by: userId })
        .eq('id', id)
        .single();
    if (error) throw error;
    return data as LearningResource;
};

// DELETE
export const deleteResource = async (id: string) => {
    const { error } = await supabase.from('learning_resources').delete().eq('id', id);
    if (error) throw error;
};