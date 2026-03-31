import { NextRequest, NextResponse } from 'next/server';
import { groq } from '@/lib/groq-api';

export async function POST(req: NextRequest) {
  try {
    const { profile } = await req.json();
    if (!profile) return NextResponse.json({ error: 'Profile data missing' }, { status: 400 });

    const systemPrompt = `You are an expert resume writer. Generate a powerful, professional 3-sentence summary (bio) based on the candidate's career data. Focus on impact and key technologies.`;
    const userPrompt = `
      Candidate Details:
      - Headline: ${profile.headline}
      - Skills: ${profile.flatSkills}
      - Experience: ${JSON.stringify(profile.experience)}
      - Projects: ${JSON.stringify(profile.projects)}
      
      Generate a professional 3-sentence summary that highlights their key strengths and target role.
    `;

    const summary = await groq([{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }]);
    return NextResponse.json({ summary: summary.trim() });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
