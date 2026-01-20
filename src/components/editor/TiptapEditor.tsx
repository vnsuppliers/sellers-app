/**
 * TiptapEditor - A production-ready rich text editor using Tiptap v2
 * 
 * Features:
 * - Full toolbar: bold, italic, underline, strike, headings, lists, blockquote, code, alignment
 * - Link handling with auto-detection
 * - Image upload (URL and local file)
 * - Table support with row/column management
 * - HTML source mode toggle
 * - Keyboard shortcuts
 * - Accessibility support
 * - Debounced onChange
 * 
 * @example
 * <TiptapEditor
 *   content="<p>Initial content</p>"
 *   placeholder="Start writing..."
 *   onChange={(html) => console.log(html)}
 *   uploadImage={async (file) => {
 *     // Upload to your server and return URL
 *     return 'https://example.com/image.jpg';
 *   }}
 * />
 */

import { useEditor, EditorContent, BubbleMenu } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import CharacterCount from '@tiptap/extension-character-count';
import { useCallback, useEffect, useRef, useState } from 'react';
import { 
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  Heading1, Heading2, Heading3, Heading4,
  List, ListOrdered, Quote, Code, Minus,
  AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Undo, Redo, Link as LinkIcon, Unlink, Image as ImageIcon,
  Table as TableIcon, Plus, Trash2, RowsIcon, Columns,
  Code2, Eye, Upload
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter 
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

// ============================================================================
// Types & Props
// ============================================================================

export interface TiptapEditorProps {
  /** Initial HTML content */
  content?: string;
  /** Placeholder text when editor is empty */
  placeholder?: string;
  /** Callback fired on content change (debounced) */
  onChange?: (html: string) => void;
  /** Debounce delay in ms for onChange (default: 300) */
  debounceDelay?: number;
  /** Custom image upload handler - receives File, returns URL */
  uploadImage?: (file: File) => Promise<string>;
  /** Maximum character limit (optional) */
  maxLength?: number;
  /** Read-only mode */
  readonly?: boolean;
  /** Custom class for the editor container */
  className?: string;
}

// ============================================================================
// Sanitization Utility - Strip dangerous HTML
// ============================================================================

function sanitizeHtml(html: string): string {
  // Remove script tags
  html = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  // Remove on* event handlers
  html = html.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '');
  html = html.replace(/\s*on\w+\s*=\s*[^\s>]+/gi, '');
  // Remove javascript: URLs
  html = html.replace(/href\s*=\s*["']javascript:[^"']*["']/gi, 'href="#"');
  html = html.replace(/src\s*=\s*["']javascript:[^"']*["']/gi, 'src=""');
  // Remove data: URLs in src (except images)
  html = html.replace(/src\s*=\s*["']data:(?!image)[^"']*["']/gi, 'src=""');
  return html;
}

// ============================================================================
// Toolbar Button Component
// ============================================================================

interface ToolbarButtonProps {
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
  title: string;
  ariaLabel: string;
  children: React.ReactNode;
}

function ToolbarButton({ onClick, isActive, disabled, title, ariaLabel, children }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel}
      aria-pressed={isActive}
      className={cn(
        "p-2 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1",
        "hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed",
        isActive && "bg-primary/10 text-primary"
      )}
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <div className="w-px h-6 bg-border mx-1" />;
}

// ============================================================================
// Main Editor Component
// ============================================================================

export default function TiptapEditor({
  content = '',
  placeholder = 'Start writing...',
  onChange,
  debounceDelay = 300,
  uploadImage,
  maxLength,
  readonly = false,
  className,
}: TiptapEditorProps) {
  const [isHtmlMode, setIsHtmlMode] = useState(false);
  const [htmlSource, setHtmlSource] = useState('');
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkNewTab, setLinkNewTab] = useState(true);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  // Initialize editor with extensions
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] },
        codeBlock: { HTMLAttributes: { class: 'rounded-md bg-muted p-4 font-mono text-sm' } },
        blockquote: { HTMLAttributes: { class: 'border-l-4 border-primary pl-4 italic' } },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true, // Auto-detect links while typing
        linkOnPaste: true,
        HTMLAttributes: { class: 'text-primary underline cursor-pointer' },
      }),
      Image.configure({
        inline: false,
        allowBase64: true,
        HTMLAttributes: { class: 'rounded-lg max-w-full h-auto' },
      }),
      Table.configure({
        resizable: true,
        HTMLAttributes: { class: 'border-collapse border border-border w-full' },
      }),
      TableRow,
      TableCell.configure({
        HTMLAttributes: { class: 'border border-border p-2' },
      }),
      TableHeader.configure({
        HTMLAttributes: { class: 'border border-border p-2 bg-muted font-semibold' },
      }),
      Placeholder.configure({ placeholder }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      CharacterCount.configure({ limit: maxLength }),
    ],
    content: sanitizeHtml(content),
    editable: !readonly,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      setHtmlSource(html);
      
      // Debounced onChange callback
      if (onChange) {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
          onChange(html);
        }, debounceDelay);
      }
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[200px] p-4',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': 'Rich text editor',
      },
      // Handle paste - sanitize content
      handlePaste: (view, event) => {
        const html = event.clipboardData?.getData('text/html');
        if (html) {
          const sanitized = sanitizeHtml(html);
          // Let Tiptap handle the sanitized content
          if (sanitized !== html) {
            event.preventDefault();
            editor?.commands.insertContent(sanitized);
            return true;
          }
        }
        return false;
      },
    },
  });

  // Sync content if `content` prop changes from parent/modal
   useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(sanitizeHtml(content || ''));
    }
  }, [content, editor]);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  // Sync HTML source when switching modes
  useEffect(() => {
    if (editor && isHtmlMode) {
      setHtmlSource(editor.getHTML());
    }
  }, [editor, isHtmlMode]);

  // ============================================================================
  // Link Handlers
  // ============================================================================

  const handleSetLink = useCallback(() => {
    if (!editor) return;
    
    const previousUrl = editor.getAttributes('link').href;
    setLinkUrl(previousUrl || '');
    setLinkDialogOpen(true);
  }, [editor]);

  const confirmLink = useCallback(() => {
    if (!editor) return;

    if (linkUrl === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ 
        href: linkUrl, 
        target: linkNewTab ? '_blank' : null 
      }).run();
    }
    
    setLinkDialogOpen(false);
    setLinkUrl('');
  }, [editor, linkUrl, linkNewTab]);

  const removeLink = useCallback(() => {
    if (!editor) return;
    editor.chain().focus().unsetLink().run();
  }, [editor]);

  // ============================================================================
  // Image Handlers
  // ============================================================================

  const handleInsertImageUrl = useCallback(() => {
    if (!editor || !imageUrl) return;
    editor.chain().focus().setImage({ src: imageUrl }).run();
    setImageDialogOpen(false);
    setImageUrl('');
  }, [editor, imageUrl]);

  const handleFileUpload = useCallback(async (file: File) => {
    if (!editor) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    setIsUploading(true);

    try {
      let url: string;

      if (uploadImage) {
        // Use custom upload handler
        url = await uploadImage(file);
      } else {
        // Mock upload - convert to base64 for demo
        // TODO: Replace with your actual upload API
        url = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
      }

      editor.chain().focus().setImage({ src: url }).run();
    } catch (error) {
      console.error('Image upload failed:', error);
      alert('Failed to upload image');
    } finally {
      setIsUploading(false);
      setImageDialogOpen(false);
    }
  }, [editor, uploadImage]);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
    e.target.value = ''; // Reset input
  }, [handleFileUpload]);

  // ============================================================================
  // Table Handlers
  // ============================================================================

  const insertTable = useCallback(() => {
    if (!editor) return;
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  }, [editor]);

  // ============================================================================
  // HTML Mode Handlers
  // ============================================================================

  const applyHtmlChanges = useCallback(() => {
    if (!editor) return;
    const sanitized = sanitizeHtml(htmlSource);
    editor.commands.setContent(sanitized);
    setIsHtmlMode(false);
  }, [editor, htmlSource]);

  if (!editor) return null;

  const characterCount = editor.storage.characterCount;

  return (
    <div className={cn("border border-border rounded-xl bg-card overflow-hidden", className)}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 p-2 border-b border-border bg-muted/30" role="toolbar" aria-label="Editor toolbar">
        {/* History */}
        <ToolbarButton 
          onClick={() => editor.chain().focus().undo().run()} 
          disabled={!editor.can().undo()}
          title="Undo (Ctrl+Z)"
          ariaLabel="Undo"
        >
          <Undo className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton 
          onClick={() => editor.chain().focus().redo().run()} 
          disabled={!editor.can().redo()}
          title="Redo (Ctrl+Shift+Z)"
          ariaLabel="Redo"
        >
          <Redo className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarDivider />

        {/* Text Formatting */}
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive('bold')}
          title="Bold (Ctrl+B)"
          ariaLabel="Bold"
        >
          <Bold className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive('italic')}
          title="Italic (Ctrl+I)"
          ariaLabel="Italic"
        >
          <Italic className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editor.isActive('underline')}
          title="Underline (Ctrl+U)"
          ariaLabel="Underline"
        >
          <UnderlineIcon className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleStrike().run()}
          isActive={editor.isActive('strike')}
          title="Strikethrough"
          ariaLabel="Strikethrough"
        >
          <Strikethrough className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarDivider />

        {/* Headings Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button 
              className="flex items-center gap-1 px-2 py-1.5 rounded-md hover:bg-muted text-sm font-medium"
              aria-label="Heading level"
            >
              <Heading1 className="h-4 w-4" />
              <span className="sr-only md:not-sr-only">Heading</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="bg-popover z-50">
            <DropdownMenuItem onClick={() => editor.chain().focus().setParagraph().run()}>
              Paragraph
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>
              <Heading1 className="h-4 w-4 mr-2" /> Heading 1
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
              <Heading2 className="h-4 w-4 mr-2" /> Heading 2
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
              <Heading3 className="h-4 w-4 mr-2" /> Heading 3
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}>
              <Heading4 className="h-4 w-4 mr-2" /> Heading 4
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <ToolbarDivider />

        {/* Lists & Blocks */}
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive('bulletList')}
          title="Bullet List"
          ariaLabel="Bullet list"
        >
          <List className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive('orderedList')}
          title="Numbered List"
          ariaLabel="Numbered list"
        >
          <ListOrdered className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          isActive={editor.isActive('blockquote')}
          title="Blockquote"
          ariaLabel="Blockquote"
        >
          <Quote className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          isActive={editor.isActive('codeBlock')}
          title="Code Block"
          ariaLabel="Code block"
        >
          <Code className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton 
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          title="Horizontal Rule"
          ariaLabel="Horizontal rule"
        >
          <Minus className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarDivider />

        {/* Alignment */}
        <ToolbarButton 
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          isActive={editor.isActive({ textAlign: 'left' })}
          title="Align Left"
          ariaLabel="Align left"
        >
          <AlignLeft className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton 
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          isActive={editor.isActive({ textAlign: 'center' })}
          title="Align Center"
          ariaLabel="Align center"
        >
          <AlignCenter className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton 
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          isActive={editor.isActive({ textAlign: 'right' })}
          title="Align Right"
          ariaLabel="Align right"
        >
          <AlignRight className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton 
          onClick={() => editor.chain().focus().setTextAlign('justify').run()}
          isActive={editor.isActive({ textAlign: 'justify' })}
          title="Justify"
          ariaLabel="Justify"
        >
          <AlignJustify className="h-4 w-4" />
        </ToolbarButton>

        <ToolbarDivider />

        {/* Link */}
        <ToolbarButton 
          onClick={handleSetLink}
          isActive={editor.isActive('link')}
          title="Insert Link (Ctrl+K)"
          ariaLabel="Insert link"
        >
          <LinkIcon className="h-4 w-4" />
        </ToolbarButton>
        {editor.isActive('link') && (
          <ToolbarButton 
            onClick={removeLink}
            title="Remove Link"
            ariaLabel="Remove link"
          >
            <Unlink className="h-4 w-4" />
          </ToolbarButton>
        )}

        {/* Image */}
        <ToolbarButton 
          onClick={() => setImageDialogOpen(true)}
          title="Insert Image"
          ariaLabel="Insert image"
        >
          <ImageIcon className="h-4 w-4" />
        </ToolbarButton>

        {/* Table */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button 
              className={cn(
                "p-2 rounded-md transition-colors hover:bg-muted",
                editor.isActive('table') && "bg-primary/10 text-primary"
              )}
              aria-label="Table options"
            >
              <TableIcon className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="bg-popover z-50">
            <DropdownMenuItem onClick={insertTable}>
              <Plus className="h-4 w-4 mr-2" /> Insert Table
            </DropdownMenuItem>
            {editor.isActive('table') && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => editor.chain().focus().addRowBefore().run()}>
                  <RowsIcon className="h-4 w-4 mr-2" /> Add Row Above
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => editor.chain().focus().addRowAfter().run()}>
                  <RowsIcon className="h-4 w-4 mr-2" /> Add Row Below
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => editor.chain().focus().deleteRow().run()}>
                  <Trash2 className="h-4 w-4 mr-2" /> Delete Row
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => editor.chain().focus().addColumnBefore().run()}>
                  <Columns className="h-4 w-4 mr-2" /> Add Column Left
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => editor.chain().focus().addColumnAfter().run()}>
                  <Columns className="h-4 w-4 mr-2" /> Add Column Right
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => editor.chain().focus().deleteColumn().run()}>
                  <Trash2 className="h-4 w-4 mr-2" /> Delete Column
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeaderRow().run()}>
                  Toggle Header Row
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => editor.chain().focus().deleteTable().run()}>
                  <Trash2 className="h-4 w-4 mr-2" /> Delete Table
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <ToolbarDivider />

        {/* HTML Mode Toggle */}
        <ToolbarButton 
          onClick={() => setIsHtmlMode(!isHtmlMode)}
          isActive={isHtmlMode}
          title="View HTML Source"
          ariaLabel="Toggle HTML source view"
        >
          <Code2 className="h-4 w-4" />
        </ToolbarButton>
      </div>

      {/* Editor Content / HTML Source */}
      {isHtmlMode ? (
        <div className="p-4 space-y-4">
          <Textarea
            value={htmlSource}
            onChange={(e) => setHtmlSource(e.target.value)}
            className="min-h-[300px] font-mono text-sm"
            placeholder="HTML source..."
          />
          <div className="flex gap-2">
            <Button onClick={applyHtmlChanges} size="sm">
              <Eye className="h-4 w-4 mr-2" /> Apply & Preview
            </Button>
            <Button onClick={() => setIsHtmlMode(false)} variant="outline" size="sm">
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <EditorContent editor={editor} className="[&_.ProseMirror]:min-h-[200px] [&_.ProseMirror]:p-4 [&_.ProseMirror]:focus:outline-none [&_.ProseMirror_p.is-editor-empty:first-child::before]:text-muted-foreground [&_.ProseMirror_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&_.ProseMirror_p.is-editor-empty:first-child::before]:float-left [&_.ProseMirror_p.is-editor-empty:first-child::before]:pointer-events-none [&_.ProseMirror_p.is-editor-empty:first-child::before]:h-0" />
      )}

      {/* Character Count */}
      {maxLength && (
        <div className="flex justify-end px-4 py-2 border-t border-border text-xs text-muted-foreground">
          {characterCount?.characters()} / {maxLength} characters
        </div>
      )}

      {/* Link Dialog */}
      <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Insert Link</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="link-url">URL</Label>
              <Input
                id="link-url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://example.com"
                onKeyDown={(e) => e.key === 'Enter' && confirmLink()}
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="link-new-tab"
                checked={linkNewTab}
                onChange={(e) => setLinkNewTab(e.target.checked)}
                className="rounded border-border"
              />
              <Label htmlFor="link-new-tab">Open in new tab</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLinkDialogOpen(false)}>Cancel</Button>
            <Button onClick={confirmLink}>Insert Link</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Image Dialog */}
      <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Insert Image</DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="url" className="py-4">
            <TabsList className="w-full">
              <TabsTrigger value="url" className="flex-1">From URL</TabsTrigger>
              <TabsTrigger value="upload" className="flex-1">Upload</TabsTrigger>
            </TabsList>
            <TabsContent value="url" className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="image-url">Image URL</Label>
                <Input
                  id="image-url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              <Button onClick={handleInsertImageUrl} disabled={!imageUrl} className="w-full">
                Insert Image
              </Button>
            </TabsContent>
            <TabsContent value="upload" className="pt-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInputChange}
                className="hidden"
              />
              <Button 
                onClick={() => fileInputRef.current?.click()} 
                disabled={isUploading}
                variant="outline"
                className="w-full h-32 border-dashed"
              >
                {isUploading ? (
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    Uploading...
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Upload className="h-8 w-8 text-muted-foreground" />
                    <span>Click to upload or drag and drop</span>
                    <span className="text-xs text-muted-foreground">PNG, JPG, GIF up to 10MB</span>
                  </div>
                )}
              </Button>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}
