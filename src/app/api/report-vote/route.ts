import { NextRequest, NextResponse } from 'next/server';
import { UserRole } from '@/types';

// In-memory data store for report votes
const reportVotes: Record<string, { votes: Array<{ voterId: string; role: string; vote: 'confirm' | 'reject' }>; score: number; status: 'pending' | 'validated' | 'rejected' }> = {};

function getVoteScoreByRole(role: string) {
  switch (role) {
    case UserRole.SuperCitizen:
      return 3;
    case UserRole.VIP:
      return 2;
    case UserRole.Provider:
      return 2;
    case UserRole.Enterprise:
      return 2;
    default:
      return 1; // citizen
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { reportId, voterId, voterRole, vote } = body;

    if (!reportId || !voterId || !voterRole || !vote) {
      return NextResponse.json({ success: false, message: 'Missing parameters' }, { status: 400 });
    }

    if (!reportVotes[reportId]) {
      reportVotes[reportId] = { votes: [], score: 0, status: 'pending' };
    }

    const entry = reportVotes[reportId];

    // Prevent double-voting by same voter
    if (entry.votes.find((v) => v.voterId === voterId)) {
      return NextResponse.json({ success: false, message: 'Already voted' }, { status: 400 });
    }

    // Compute score
    const base = getVoteScoreByRole(voterRole);
    const delta = vote === 'confirm' ? base : -base;
    entry.score += delta;
    entry.votes.push({ voterId, role: voterRole, vote });

    // Thresholds
    if (entry.score >= 3) {
      entry.status = 'validated';
    }

    if (entry.score <= -3) {
      entry.status = 'rejected';
    }

    return NextResponse.json({ success: true, data: { reportId, score: entry.score, status: entry.status } });
  } catch (error) {
    console.error('report-vote error', error);
    return NextResponse.json({ success: false, message: 'Error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const reportId = url.searchParams.get('reportId');
  if (!reportId) return NextResponse.json({ success: false, message: 'Missing reportId' }, { status: 400 });
  const entry = reportVotes[reportId];
  if (!entry) return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true, data: entry });
}
