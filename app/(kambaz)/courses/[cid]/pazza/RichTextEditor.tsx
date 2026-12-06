"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

export default function RichTextEditor({
    onChange,
    initialContent = "",
}: {
    onChange: (html: string) => void;
    initialContent?: string;
}) {
    const editor = useEditor({
        extensions: [StarterKit],
        content: initialContent,
        immediatelyRender: false, // required in Next.js to avoid a server/client mismatch
        editorProps: {
            attributes: {
                class:
                    "min-h-[200px] p-2 outline-none [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6",
            },
        },
        onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
    });
    if (!editor) return null;
    const btn = (label: string, active: boolean, run: () => void) => (
        <button
            type="button"
            onClick={run}
            className={`rounded px-2 py-1 text-sm ${active ? "bg-gray-300" : "hover:bg-gray-200"}`}
        >
            {label}
        </button>
    );
    return (
        <div className="rounded border bg-white">
            <div className="flex gap-1 border-b bg-gray-50 p-1">
                {btn("B", editor.isActive("bold"), () => editor.chain().focus().toggleBold().run())}
                {btn("I", editor.isActive("italic"), () => editor.chain().focus().toggleItalic().run())}
                {btn("• List", editor.isActive("bulletList"), () => editor.chain().focus().toggleBulletList().run())}
                {btn("1. List", editor.isActive("orderedList"), () => editor.chain().focus().toggleOrderedList().run())}
            </div>
            <EditorContent editor={editor} />
        </div>
    );
}