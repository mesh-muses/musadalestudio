import React, { useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Bold, Italic, Underline, Palette, Type } from "lucide-react";

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}

export function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
    const editorRef = useRef<HTMLDivElement>(null);
    const lastValueRef = useRef(value);
    const [isEmpty, setIsEmpty] = React.useState(!value || value === "<br>" || value === "<div><br></div>");

    // Set initial content
    useEffect(() => {
        if (editorRef.current) {
            editorRef.current.innerHTML = value;
        }
    }, []);

    // Handle external updates (like switching sections)
    useEffect(() => {
        const editor = editorRef.current;
        if (!editor) return;

        // Check if the external value is actually different from current DOM
        // and also different from the last value we broadcasted.
        if (value !== lastValueRef.current && editor.innerHTML !== value) {
            editor.innerHTML = value;
            lastValueRef.current = value;
            setIsEmpty(!value || value === "<br>" || value === "<div><br></div>");
        }
    }, [value]);

    const handleInput = () => {
        const editor = editorRef.current;
        if (!editor) return;

        const html = editor.innerHTML;
        // Optimization: only broadcast if the content actually changed
        if (html !== lastValueRef.current) {
            lastValueRef.current = html;
            onChange(html);
        }
        setIsEmpty(!html || html === "<br>" || html === "<div><br></div>");
    };

    const execCommand = (e: React.MouseEvent | React.ChangeEvent<any>, command: string, cmdValue?: string) => {
        if ('preventDefault' in e) e.preventDefault();

        document.execCommand(command, false, cmdValue);
        handleInput();

        // Use requestAnimationFrame to ensure focus happens after DOM cycles
        requestAnimationFrame(() => {
            editorRef.current?.focus();
        });
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        e.preventDefault(); // CRITICAL: Prevents button from taking focus from selection
    };

    return (
        <div className="border border-border rounded-md bg-[#0a0a0a] overflow-hidden">
            <div className="flex items-center gap-1 p-2 border-b border-border bg-secondary/40">
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    onMouseDown={handleMouseDown}
                    onClick={(e) => execCommand(e, "bold")}
                >
                    <Bold className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    onMouseDown={handleMouseDown}
                    onClick={(e) => execCommand(e, "italic")}
                >
                    <Italic className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    onMouseDown={handleMouseDown}
                    onClick={(e) => execCommand(e, "underline")}
                >
                    <Underline className="h-4 w-4" />
                </Button>
                <div className="w-[1px] h-4 bg-border mx-1" />
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 relative overflow-hidden group"
                    onMouseDown={handleMouseDown}
                >
                    <Palette className="h-4 w-4" />
                    <input
                        type="color"
                        title="Pick a color"
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        onChange={(e) => execCommand(e, "foreColor", e.target.value)}
                    />
                    <div className="absolute bottom-0 left-0 w-full h-[2px] bg-primary scale-x-0 group-hover:scale-x-100 transition-transform" />
                </Button>
                <div className="flex items-center gap-1 px-2 border-l border-border h-6 shrink-0">
                    <button
                        className="w-4 h-4 rounded-full bg-white border border-border"
                        title="White"
                        onMouseDown={handleMouseDown}
                        onClick={(e) => execCommand(e, "foreColor", "#ffffff")}
                    />
                    <button
                        className="w-4 h-4 rounded-full bg-[#999999] border border-border"
                        title="Brand Grey"
                        onMouseDown={handleMouseDown}
                        onClick={(e) => execCommand(e, "foreColor", "#999999")}
                    />
                </div>
                <select
                    className="bg-transparent text-xs border-none focus:ring-0 cursor-pointer outline-none shrink-0"
                    onMouseDown={handleMouseDown}
                    onChange={(e) => execCommand(e, "fontSize", e.target.value)}
                >
                    <option value="3" className="bg-[#0a0a0a]">Normal</option>
                    <option value="1" className="bg-[#0a0a0a]">Small</option>
                    <option value="4" className="bg-[#0a0a0a]">Large</option>
                    <option value="6" className="bg-[#0a0a0a]">Heading</option>
                    <option value="7" className="bg-[#0a0a0a]">Huge</option>
                </select>
            </div>
            <div className="relative">
                <div
                    ref={editorRef}
                    contentEditable
                    onInput={handleInput}
                    onBlur={handleInput}
                    className="p-4 min-h-[150px] focus:outline-none prose prose-invert max-w-none text-[#999999] selection:bg-primary/20 [&_b]:text-white [&_strong]:text-white [&_font[size='7']]:text-5xl [&_font[size='6']]:text-3xl [&_font[size='5']]:text-2xl [&_font[size='4']]:text-xl [&_font[size='3']]:text-base [&_font[size='2']]:text-sm [&_font[size='1']]:text-xs relative z-0"
                />
                {isEmpty && (
                    <div className="absolute top-4 left-4 text-muted-foreground pointer-events-none opacity-50 z-[-1]">
                        {placeholder}
                    </div>
                )}
            </div>
        </div>
    );
}
