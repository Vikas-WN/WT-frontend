export interface TimelogTask { key: string; label: string; subcategories: string[] }
export interface TimelogTaskSettingsData { tasks: TimelogTask[]; max_entry_hours?: number }
