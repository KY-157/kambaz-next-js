"use client";

export default function FolderFilters({
    folders,
    selected,
    onSelect,
}: {
    folders: string[];
    selected: string | null;
    onSelect: (folder: string | null) => void;
}) {
    return (
        <div
            id="wd-pazza-folder-filters"
            className="sticky top-10 z-10 flex gap-4 bg-gray-200 px-4 py-1 text-sm"
        >
            {folders.map((folder) => (
                <button
                    key={folder}
                    type="button"
                    onClick={() => onSelect(selected === folder ? null : folder)}
                    className={
                        selected === folder
                            ? "font-bold underline"
                            : "text-gray-700 hover:underline"
                    }
                >
                    {folder}
                </button>
            ))}
        </div>
    )
}