'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Plus, ExternalLink, BarChart, Settings, LogOut } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { LinkItem } from '@/components/LinkItem';

interface LinkItemType {
  _id: string;
  title: string;
  url: string;
  description?: string;
  thumbnail?: string;
  isActive: boolean;
  clicks: number;
  order: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [links, setLinks] = useState<LinkItemType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingLink, setIsAddingLink] = useState(false);
  const [editingLink, setEditingLink] = useState<string | null>(null);
  const [newLink, setNewLink] = useState({ title: '', url: '', description: '' });
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    // Load user data from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    } else {
      router.push('/login');
      return;
    }

    // Fetch user's links
    fetchLinks();
  }, [router]);

  const fetchLinks = async () => {
    try {
      const response = await fetch('/api/links');
      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch links');
      }
      const data = await response.json();
      setLinks(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load links",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddLink = async () => {
    if (!newLink.title || !newLink.url) {
      toast({
        title: "Error",
        description: "Title and URL are required",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLink),
      });

      if (!response.ok) throw new Error('Failed to add link');

      const addedLink = await response.json();
      setLinks([...links, addedLink]);
      setNewLink({ title: '', url: '', description: '' });
      setIsAddingLink(false);

      toast({
        title: "Success",
        description: "Link added successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add link",
        variant: "destructive",
      });
    }
  };

  const handleUpdateLink = async (link: LinkItemType) => {
    try {
      const response = await fetch('/api/links', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(link),
      });

      if (!response.ok) throw new Error('Failed to update link');

      const updatedLink = await response.json();
      setLinks(links.map(l => l._id === updatedLink._id ? updatedLink : l));
      setEditingLink(null);

      toast({
        title: "Success",
        description: "Link updated successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update link",
        variant: "destructive",
      });
    }
  };

  const handleDeleteLink = async (linkId: string) => {
    if (!confirm('Are you sure you want to delete this link?')) return;

    try {
      const response = await fetch(`/api/links?id=${linkId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete link');

      setLinks(links.filter(l => l._id !== linkId));

      toast({
        title: "Success",
        description: "Link deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete link",
        variant: "destructive",
      });
    }
  };

  const toggleLinkActive = async (link: LinkItemType) => {
    const updatedLink = { ...link, isActive: !link.isActive };
    await handleUpdateLink(updatedLink);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    localStorage.removeItem('user');
    router.push('/');
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = links.findIndex((link) => link._id === active.id);
      const newIndex = links.findIndex((link) => link._id === over?.id);

      const newLinks = arrayMove(links, oldIndex, newIndex);
      setLinks(newLinks);

      // Update the order in the backend
      try {
        const linkIds = newLinks.map(link => link._id);
        await fetch('/api/links/reorder', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ linkIds }),
        });

        toast({
          title: "Success",
          description: "Links reordered successfully",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to save link order",
          variant: "destructive",
        });
        // Revert to original order on error
        fetchLinks();
      }
    }

    setActiveId(null);
  };

  const updateLinkField = (linkId: string, field: string, value: string) => {
    setLinks(links.map(l =>
      l._id === linkId ? { ...l, [field]: value } : l
    ));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  const activeLink = activeId ? links.find(l => l._id === activeId) : null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold">LinkTree Clone</h1>
              {user && (
                <span className="text-sm text-gray-600">
                  @{user.username}
                </span>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <Link href={`/${user?.username}`} target="_blank">
                <Button variant="outline" size="sm">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Profile
                </Button>
              </Link>
              <Link href="/dashboard/analytics">
                <Button variant="outline" size="sm">
                  <BarChart className="w-4 h-4 mr-2" />
                  Analytics
                </Button>
              </Link>
              <Link href="/dashboard/settings">
                <Button variant="outline" size="sm">
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          {/* Add Link Button */}
          <div className="mb-6">
            {!isAddingLink ? (
              <Button onClick={() => setIsAddingLink(true)} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add New Link
              </Button>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Add New Link</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={newLink.title}
                      onChange={(e) => setNewLink({ ...newLink, title: e.target.value })}
                      placeholder="My Website"
                    />
                  </div>
                  <div>
                    <Label htmlFor="url">URL</Label>
                    <Input
                      id="url"
                      value={newLink.url}
                      onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                      placeholder="https://example.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description (Optional)</Label>
                    <Input
                      id="description"
                      value={newLink.description}
                      onChange={(e) => setNewLink({ ...newLink, description: e.target.value })}
                      placeholder="Check out my website"
                    />
                  </div>
                </CardContent>
                <CardFooter className="space-x-2">
                  <Button onClick={handleAddLink}>Add Link</Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsAddingLink(false);
                      setNewLink({ title: '', url: '', description: '' });
                    }}
                  >
                    Cancel
                  </Button>
                </CardFooter>
              </Card>
            )}
          </div>

          {/* Links List with Drag and Drop */}
          <div className="space-y-4">
            {links.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <p className="text-gray-500">No links added yet. Add your first link to get started!</p>
                </CardContent>
              </Card>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={links.map(l => l._id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-3">
                    {links.map((link) => (
                      <LinkItem
                        key={link._id}
                        link={link}
                        isEditing={editingLink === link._id}
                        onEdit={() => setEditingLink(link._id)}
                        onSave={handleUpdateLink}
                        onCancel={() => setEditingLink(null)}
                        onDelete={() => handleDeleteLink(link._id)}
                        onToggleActive={() => toggleLinkActive(link)}
                        onUpdateField={(field, value) => updateLinkField(link._id, field, value)}
                      />
                    ))}
                  </div>
                </SortableContext>
                <DragOverlay>
                  {activeLink ? (
                    <Card className="shadow-2xl opacity-90">
                      <CardContent className="pt-6">
                        <div className="flex items-center space-x-3">
                          <div>
                            <h3 className="font-semibold">{activeLink.title}</h3>
                            <p className="text-sm text-gray-500">{activeLink.url}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ) : null}
                </DragOverlay>
              </DndContext>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}