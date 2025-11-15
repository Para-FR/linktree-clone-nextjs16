'use client';

import { useEffect, useState } from 'react';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { ExternalLink } from 'lucide-react';

interface ProfileData {
  user: {
    username: string;
    displayName: string;
    bio?: string;
    profileImage?: string;
    backgroundType: 'color' | 'gradient' | 'image';
    backgroundColor?: string;
    backgroundGradient?: {
      from: string;
      to: string;
      direction: string;
    };
    backgroundImage?: string;
  };
  links: Array<{
    _id: string;
    title: string;
    url: string;
    description?: string;
    thumbnail?: string;
    style: {
      backgroundColor?: string;
      textColor?: string;
      borderRadius?: string;
      borderColor?: string;
      shadow?: boolean;
    };
  }>;
}

export default function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [username, setUsername] = useState<string>('');

  useEffect(() => {
    params.then((resolvedParams) => {
      setUsername(resolvedParams.username);
      fetchProfile(resolvedParams.username);
    });
  }, [params]);

  const fetchProfile = async (user: string) => {
    try {
      const response = await fetch(`/api/profile/${user}`);

      if (response.status === 404) {
        setError('Profile not found');
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to load profile');
      }

      const data = await response.json();
      setProfile(data);
    } catch (err) {
      setError('Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkClick = async (linkId: string, url: string) => {
    // Track the click
    try {
      await fetch(`/api/profile/${username}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ linkId }),
      });
    } catch (error) {
      console.error('Failed to track click:', error);
    }

    // Open the link
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Profile Not Found</h1>
          <p className="text-gray-600">The profile @{username} doesn't exist.</p>
        </div>
      </div>
    );
  }

  // Determine background style
  const getBackgroundStyle = () => {
    const { backgroundType, backgroundColor, backgroundGradient, backgroundImage } = profile.user;

    switch (backgroundType) {
      case 'gradient':
        if (backgroundGradient) {
          return {
            background: `linear-gradient(${backgroundGradient.direction}, ${backgroundGradient.from}, ${backgroundGradient.to})`,
          };
        }
        break;
      case 'image':
        if (backgroundImage) {
          return {
            backgroundImage: `url(${backgroundImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
          };
        }
        break;
      case 'color':
      default:
        return {
          backgroundColor: backgroundColor || '#ffffff',
        };
    }
    return { backgroundColor: '#ffffff' };
  };

  return (
    <div className="min-h-screen" style={getBackgroundStyle()}>
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Profile Header */}
        <div className="text-center mb-8">
          {profile.user.profileImage ? (
            <div className="w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden">
              <Image
                src={profile.user.profileImage}
                alt={profile.user.displayName}
                width={96}
                height={96}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gray-200 flex items-center justify-center">
              <span className="text-3xl font-bold text-gray-600">
                {profile.user.displayName.charAt(0).toUpperCase()}
              </span>
            </div>
          )}

          <h1 className="text-2xl font-bold mb-2">{profile.user.displayName}</h1>
          <p className="text-gray-600 mb-2">@{profile.user.username}</p>
          {profile.user.bio && (
            <p className="text-gray-700 max-w-md mx-auto">{profile.user.bio}</p>
          )}
        </div>

        {/* Links */}
        <div className="space-y-4">
          {profile.links.map((link) => {
            const linkStyle = {
              backgroundColor: link.style?.backgroundColor || '#000000',
              color: link.style?.textColor || '#ffffff',
              borderRadius: link.style?.borderRadius || '8px',
              border: link.style?.borderColor ? `2px solid ${link.style.borderColor}` : 'none',
              boxShadow: link.style?.shadow ? '0 4px 6px rgba(0, 0, 0, 0.1)' : 'none',
            };

            return (
              <button
                key={link._id}
                onClick={() => handleLinkClick(link._id, link.url)}
                className="w-full p-4 transition-transform hover:scale-105 flex items-center justify-between group"
                style={linkStyle}
              >
                <div className="text-left">
                  <h3 className="font-semibold">{link.title}</h3>
                  {link.description && (
                    <p className="text-sm opacity-90 mt-1">{link.description}</p>
                  )}
                </div>
                {link.thumbnail ? (
                  <Image
                    src={link.thumbnail}
                    alt={link.title}
                    width={48}
                    height={48}
                    className="rounded"
                  />
                ) : (
                  <ExternalLink className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-sm text-gray-500">
          <p>
            Create your own LinkTree Clone.{' '}
            <a href="/" className="underline hover:text-gray-700">
              Get started for free
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}