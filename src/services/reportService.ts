export async function voteReport(reportId: string, voterId: string, voterRole: string, vote: 'confirm' | 'reject') {
  const response = await fetch('/api/report-vote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reportId, voterId, voterRole, vote }),
  });
  return response.json();
}

export async function getReportVotes(reportId: string) {
  const response = await fetch(`/api/report-vote?reportId=${encodeURIComponent(reportId)}`);
  return response.json();
}
