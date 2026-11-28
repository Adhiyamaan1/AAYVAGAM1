import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import {
    listDictionary,
    createEntry,
    deleteEntry,
    updateEntry,
    type DictionaryEntry,
} from '../services/dictionaryService';

export const DictionaryPanel = () => {
    const [entries, setEntries] = useState<DictionaryEntry[]>([]);
    const [userId, setUserId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    // Get signed‑in user ID once
    useEffect(() => {
        const session = supabase.auth.session();
        setUserId(session?.user?.id ?? null);
    }, []);

    // Load dictionary entries after we know the user
    useEffect(() => {
        if (!userId) return;
        (async () => {
            try {
                const rows = await listDictionary();
                setEntries(rows);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        })();
    }, [userId]);

    // ---- handlers ------------------------------------------------
    const handleAdd = async (term: string, definition: string) => {
        if (!userId) return;
        const newRow = await createEntry(term, definition, userId);
        setEntries([newRow, ...entries]);
    };

    const handleDelete = async (id: string) => {
        await deleteEntry(id);
        setEntries(prev => prev.filter(e => e.id !== id));
    };

    const handleUpdate = async (id: string, updates: Partial<DictionaryEntry>) => {
        if (!userId) return;
        const updated = await updateEntry(id, updates, userId);
        setEntries(prev => prev.map(e => (e.id === id ? updated : e)));
    };

    // ---- render --------------------------------------------------
    if (loading) return <p>Loading …</p>;

    return (
        <div>
            <h2>Dictionary</h2>
            {/* UI for adding a term – call handleAdd */}
            {/* List entries */}
            {entries.map(entry => (
                <div key={entry.id}>
                    <strong>{entry.term}</strong>: {entry.definition}
                    {/* Buttons for edit/delete – call handleUpdate / handleDelete */}
                </div>
            ))}
        </div>
    );
};