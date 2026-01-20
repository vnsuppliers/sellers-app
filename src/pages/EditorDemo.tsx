/**
 * Editor Demo Page - Example integration of TiptapEditor
 * 
 * This page demonstrates:
 * - Using TiptapEditor in a form
 * - Getting HTML output on submit
 * - Custom image upload handler
 */

import { useState } from 'react';
import { VendorLayout } from '@/components/layout/VendorLayout';
import TiptapEditor from '@/components/editor/TiptapEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Copy, FileText, Send } from 'lucide-react';

export default function EditorDemo() {
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('<p>Start writing your content here...</p>');
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [outputHtml, setOutputHtml] = useState('');

  // Example: Custom image upload handler
  // Replace this with your actual API call
  const handleImageUpload = async (file: File): Promise<string> => {
    // TODO: Replace with actual upload to your server/CDN
    // Example API call:
    // const formData = new FormData();
    // formData.append('image', file);
    // const response = await fetch('/api/upload', { method: 'POST', body: formData });
    // const { url } = await response.json();
    // return url;

    // Mock: Convert to base64 for demo purposes
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        // Simulate network delay
        setTimeout(() => resolve(reader.result as string), 1000);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Handle content changes (debounced by TiptapEditor)
  const handleContentChange = (html: string) => {
    setContent(html);
    setLastSaved(new Date().toLocaleTimeString());
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Get the HTML content for submission
    setOutputHtml(content);
    
    toast({
      title: "Content saved!",
      description: `Article "${title}" has been saved successfully.`,
    });

    console.log('Submitted content:', {
      title,
      content,
      contentLength: content.length,
    });
  };

  const copyHtml = () => {
    navigator.clipboard.writeText(content);
    toast({ title: "HTML copied to clipboard!" });
  };

  return (
    <VendorLayout title="Rich Text Editor Demo">
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Editor */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Content Editor
              </CardTitle>
              <CardDescription>
                Create rich content with formatting, images, links, and tables
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Title Input */}
                <div className="space-y-2">
                  <Label htmlFor="title">Article Title</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter article title..."
                    required
                  />
                </div>

                {/* Rich Text Editor */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Content</Label>
                    {lastSaved && (
                      <span className="text-xs text-muted-foreground">
                        Auto-saved at {lastSaved}
                      </span>
                    )}
                  </div>
                  <TiptapEditor
                    content={content}
                    onChange={handleContentChange}
                    uploadImage={handleImageUpload}
                    placeholder="Write your article content here..."
                    debounceDelay={500}
                  />
                </div>

                {/* Submit Button */}
                <div className="flex gap-4">
                  <Button type="submit" className="gradient-primary">
                    <Send className="h-4 w-4 mr-2" />
                    Publish Article
                  </Button>
                  <Button type="button" variant="outline" onClick={copyHtml}>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy HTML
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Output Preview */}
        <div className="space-y-6">
          {/* HTML Output */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">HTML Output</CardTitle>
              <CardDescription>
                The raw HTML that will be submitted
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="rounded-lg bg-muted p-4 text-xs overflow-auto max-h-[300px]">
                {content || '<p>No content yet...</p>'}
              </pre>
            </CardContent>
          </Card>

          {/* Usage Guide */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Editor Features</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-3">
              <div>
                <strong>Text Formatting:</strong>
                <p className="text-muted-foreground">Bold, italic, underline, strike, headings</p>
              </div>
              <div>
                <strong>Keyboard Shortcuts:</strong>
                <ul className="text-muted-foreground list-disc list-inside">
                  <li>Ctrl+B: Bold</li>
                  <li>Ctrl+I: Italic</li>
                  <li>Ctrl+U: Underline</li>
                  <li>Ctrl+K: Insert link</li>
                  <li>Ctrl+Z/Y: Undo/Redo</li>
                </ul>
              </div>
              <div>
                <strong>Media:</strong>
                <p className="text-muted-foreground">Images via URL or upload, tables with row/column controls</p>
              </div>
              <div>
                <strong>Source Mode:</strong>
                <p className="text-muted-foreground">Click the code icon to view/edit raw HTML</p>
              </div>
            </CardContent>
          </Card>

          {/* Integration Example */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Integration Code</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="rounded-lg bg-muted p-4 text-xs overflow-auto">
{`import TiptapEditor from '@/components/editor/TiptapEditor';

// In your component:
<TiptapEditor
  content={content}
  onChange={(html) => setContent(html)}
  uploadImage={async (file) => {
    // Upload to your server
    const url = await uploadToServer(file);
    return url;
  }}
  placeholder="Start writing..."
  maxLength={10000}
/>`}
              </pre>
            </CardContent>
          </Card>
        </div>
      </div>
    </VendorLayout>
  );
}
