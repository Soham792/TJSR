import { NextRequest, NextResponse } from 'next/server';
import { groq, safeJSON } from '@/lib/groq-api';

export async function POST(req: NextRequest) {
  try {
    const { bullet, targetRole } = await req.json();
    if (!bullet) return NextResponse.json({ error: 'Bullet text missing' }, { status: 400 });

    const systemPrompt = `You are an expert resume writer. Rewrite the given bullet point for a ${targetRole || 'Software Engineer'} using the STAR method (Situation, Task, Action, Result). Focus on impact, quantification, and strong action verbs. Return JSON with 'improved' array of 3 options.`;
    const userPrompt = `
      Bullet: ${bullet}
      
      Return JSON:
      {
        "improved": ["Option 1 (STAR)", "Option 2 (STAR)", "Option 3 (STAR)"]
      }
    `;

    const raw = await groq([{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }]);
    const data = safeJSON(raw, { improved: [bullet] });
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
