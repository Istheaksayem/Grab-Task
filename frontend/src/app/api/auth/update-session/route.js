import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Fetch updated user data from backend
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const response = await fetch(`${apiUrl}/api/auth/user/${session.user.email}`);
    const result = await response.json();

    if (result.success) {
      // Return updated user data
      return NextResponse.json({
        success: true,
        user: {
          id: result.data._id.toString(),
          email: result.data.email,
          name: result.data.name,
          role: result.data.role || 'user',
          vipTier: result.data.vipTier,
          balance: result.data.balance
        }
      });
    }

    return NextResponse.json(
      { error: 'Failed to fetch user data' },
      { status: 500 }
    );
  } catch (error) {
    console.error('Update session error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
