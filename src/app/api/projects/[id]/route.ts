import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Project from '@/models/Project';
import Payment from '@/models/Payment';
import ActivityLog from '@/models/ActivityLog';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const project = await Project.findById(params.id)
      .populate('engineerId', 'name email')
      .populate('clientId', 'name email');

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Check authorization
    const userId = (session.user as any).id;
    const isEngineer = project.engineerId._id.toString() === userId;
    const isClient = project.clientId && project.clientId._id.toString() === userId;

    if (!isEngineer && !isClient) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Fetch related data
    const payments = await Payment.find({ projectId: params.id }).sort({ createdAt: -1 });
    const activityLogs = await ActivityLog.find({ projectId: params.id })
      .sort({ timestamp: -1 })
      .limit(20)
      .populate('userId', 'name');

    return NextResponse.json({
      project,
      payments,
      activityLogs,
    }, { status: 200 });
  } catch (error: any) {
    console.error('Get project error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== 'engineer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();

    const project = await Project.findById(params.id);

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Check ownership
    if (project.engineerId.toString() !== (session.user as any).id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const updates = await request.json();

    // Update project
    Object.assign(project, updates);
    await project.save();

    // Log activity
    await ActivityLog.create({
      projectId: params.id,
      userId: (session.user as any).id,
      action: `Updated project details`,
    });

    return NextResponse.json({ project }, { status: 200 });
  } catch (error: any) {
    console.error('Update project error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
