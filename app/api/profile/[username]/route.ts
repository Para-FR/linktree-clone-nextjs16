import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Link from '@/models/Link';
import Analytics from '@/models/Analytics';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;
  try {
    await dbConnect();

    // Find user by username
    const user = await User.findOne({ username });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get user's active links
    const links = await Link.find({
      userId: user._id,
      isActive: true
    }).sort({ order: 1 });

    // Return public profile data
    const profileData = {
      user: {
        username: user.username,
        displayName: user.displayName,
        bio: user.bio,
        profileImage: user.profileImage,
        backgroundType: user.backgroundType,
        backgroundColor: user.backgroundColor,
        backgroundGradient: user.backgroundGradient,
        backgroundImage: user.backgroundImage,
      },
      links: links.map(link => ({
        _id: link._id,
        title: link.title,
        url: link.url,
        description: link.description,
        thumbnail: link.thumbnail,
        style: link.style,
      })),
    };

    return NextResponse.json(profileData);
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
  }
}

// Track link click
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;
  try {
    const { linkId } = await request.json();

    if (!linkId) {
      return NextResponse.json({ error: 'Link ID is required' }, { status: 400 });
    }

    await dbConnect();

    // Find user by username
    const user = await User.findOne({ username });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Find and update link
    const link = await Link.findOneAndUpdate(
      { _id: linkId, userId: user._id },
      { $inc: { clicks: 1 } },
      { new: true }
    );

    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    // Record analytics
    const userAgent = request.headers.get('user-agent') || '';
    const referrer = request.headers.get('referer') || '';

    await Analytics.create({
      linkId: link._id,
      userId: user._id,
      userAgent,
      referrer,
      timestamp: new Date(),
    });

    return NextResponse.json({ message: 'Click tracked successfully' });
  } catch (error) {
    console.error('Error tracking click:', error);
    return NextResponse.json({ error: 'Failed to track click' }, { status: 500 });
  }
}