import { NextRequest, NextResponse } from 'next/server';
import { groq, safeJSON } from '@/lib/groq-api';

export async function POST(req: NextRequest) {
  try {
    const { skills } = await req.json();
    if (!skills || !Array.isArray(skills)) return NextResponse.json({ error: 'Skills list missing' }, { status: 400 });

    const systemPrompt = `You are a technical recruiter. Categorize the given list of skills into four groups: Programming Languages, Frameworks & Libraries, Tools & Cloud, and Soft Skills. Return JSON ONLY.`;
    const userPrompt = `
      Skills: ${skills.join(', ')}
      
      Return JSON:
      {
        "languages": ["<skill1>", "<skill2>"],
        "frameworks": ["<skill1>", "<skill2>"],
        "tools": ["<skill1>", "<skill2>"],
        "soft": ["<skill1>", "<skill2>"]
      }
    `;

    const raw = await groq([{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }]);
    const data = safeJSON(raw, { languages: [], frameworks: [], tools: [], soft: [] });
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
