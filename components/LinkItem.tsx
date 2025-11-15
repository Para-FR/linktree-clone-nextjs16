'use client';

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { GripVertical, Edit, Trash2, Eye, EyeOff } from 'lucide-react';

interface LinkItemProps {
  link: {
    _id: string;
    title: string;
    url: string;
    description?: string;
    isActive: boolean;
    clicks: number;
  };
  isEditing: boolean;
  onEdit: () => void;
  onSave: (link: any) => void;
  onCancel: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
  onUpdateField: (field: string, value: string) => void;
}

export function LinkItem({
  link,
  isEditing,
  onEdit,
  onSave,
  onCancel,
  onDelete,
  onToggleActive,
  onUpdateField,
}: LinkItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: link._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="touch-none">
      <Card className={`link-card ${!link.isActive ? 'opacity-60' : ''} ${isDragging ? 'shadow-lg scale-105' : ''} transition-all duration-200`}>
        <CardContent className="pt-6">
          {isEditing ? (
            <div className="space-y-4">
              <Input
                value={link.title}
                onChange={(e) => onUpdateField('title', e.target.value)}
                placeholder="Title"
              />
              <Input
                value={link.url}
                onChange={(e) => onUpdateField('url', e.target.value)}
                placeholder="URL"
              />
              <Input
                value={link.description || ''}
                onChange={(e) => onUpdateField('description', e.target.value)}
                placeholder="Description (Optional)"
              />
              <div className="flex space-x-2">
                <Button size="sm" onClick={() => onSave(link)}>
                  Save
                </Button>
                <Button size="sm" variant="outline" onClick={onCancel}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div
                  className="cursor-grab active:cursor-grabbing touch-none"
                  {...attributes}
                  {...listeners}
                >
                  <GripVertical className="w-5 h-5 text-gray-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">{link.title}</h3>
                  <p className="text-sm text-gray-500">{link.url}</p>
                  {link.description && (
                    <p className="text-sm text-gray-600 mt-1">{link.description}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-1">{link.clicks} clicks</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button size="sm" variant="ghost" onClick={onToggleActive}>
                  {link.isActive ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
                </Button>
                <Button size="sm" variant="ghost" onClick={onEdit}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={onDelete}>
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}