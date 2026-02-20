import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Project from '@/models/Project';
import ActivityLog from '@/models/ActivityLog';
import { calculateProjectCost } from '@/lib/calculations';
import { randomUUID } from 'crypto';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const userId = (session.user as any).id;
    const userRole = (session.user as any).role;

    let query: any = {};
    if (userRole === 'engineer') {
      query.engineerId = userId;
    } else if (userRole === 'client') {
      query.clientId = userId;
    }

    const projects = await Project.find(query)
      .populate('engineerId', 'name email')
      .populate('clientId', 'name email')
      .sort({ createdAt: -1 });

    return NextResponse.json({ projects }, { status: 200 });
  } catch (error: any) {
    console.error('Get projects error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== 'engineer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { name, location, plotSize, floors, materialType, clientId } = await request.json();

    if (!name || !location || !plotSize || !floors || !materialType) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    if (plotSize <= 0) {
      return NextResponse.json({ error: 'Plot size must be greater than 0' }, { status: 400 });
    }

    if (floors < 1 || floors > 10) {
      return NextResponse.json({ error: 'Floors must be between 1 and 10' }, { status: 400 });
    }

    await connectDB();

    const costResult = calculateProjectCost(plotSize, floors, materialType);

    const project = await Project.create({
      name,
      location,
      plotSize,
      floors,
      materialType,
      estimatedCost: costResult.totalCost,
      costBreakdown: costResult.breakdown,
      currentPhase: 'foundation',
      progressPercentage: 25,
      status: 'active',
      images: [],
      publicToken: randomUUID(),
      engineerId: (session.user as any).id,
      clientId: clientId || undefined,
    });

    await ActivityLog.create({
      projectId: project._id,
      userId: (session.user as any).id,
      action: `Created project "${name}"`,
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (error: any) {
    console.error('Create project error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
