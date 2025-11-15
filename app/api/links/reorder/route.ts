import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Link from '@/models/Link';
import jwt from 'jsonwebtoken';

// Helper to get user ID from token
function getUserIdFromToken(request: NextRequest): string | null {
  const token = request.cookies.get('token')?.value;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    return decoded.userId;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const userId = getUserIdFromToken(request);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { linkIds } = await request.json();

    if (!Array.isArray(linkIds)) {
      return NextResponse.json({ error: 'Invalid link IDs' }, { status: 400 });
    }

    await dbConnect();

    // Update the order of each link
    const updatePromises = linkIds.map((linkId, index) =>
      Link.findOneAndUpdate(
        { _id: linkId, userId },
        { order: index },
        { new: true }
      )
    );

    await Promise.all(updatePromises);

    return NextResponse.json({ message: 'Links reordered successfully' });
  } catch (error) {
    console.error('Error reordering links:', error);
    return NextResponse.json({ error: 'Failed to reorder links' }, { status: 500 });
  }
}