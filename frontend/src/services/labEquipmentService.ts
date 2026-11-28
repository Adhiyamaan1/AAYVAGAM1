// src/services/labEquipmentService.ts
import { supabase } from '../lib/supabaseClient';

export type LabEquipment = {
    id: string;
    name: string;
    description?: string;
    status?: string;
    owner_id?: string;
    created_at: string;
};

// READ
export const listEquipment = async (): Promise<LabEquipment[]> => {
    const { data, error } = await supabase.from('lab_equipment').select('*');
    if (error) throw error;
    return data as LabEquipment[];
};

// CREATE
export const createEquipment = async (
    name: string,
    description: string,
    status: string,
    userId: string
) => {
    const { data, error } = await supabase
        .from('lab_equipment')
        .insert({ name, description, status, owner_id: userId })
        .single();
    if (error) throw error;
    return data as LabEquipment;
};

// UPDATE
export const updateEquipment = async (
    id: string,
    updates: Partial<LabEquipment>,
    userId: string
) => {
    const { data, error } = await supabase
        .from('lab_equipment')
        .update({ ...updates, owner_id: userId })
        .eq('id', id)
        .single();
    if (error) throw error;
    return data as LabEquipment;
};

// DELETE
export const deleteEquipment = async (id: string) => {
    const { error } = await supabase.from('lab_equipment').delete().eq('id', id);
    if (error) throw error;
};