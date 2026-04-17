import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { seedDatabase } from '@/lib/seed';

export async function POST() {
  try {
    await connectDB();
    const result = await seedDatabase();

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully',
      data: result,
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to seed database',
      },
      { status: 500 }
    );
  }
}
