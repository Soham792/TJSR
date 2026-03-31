import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

// ─── PDF text extractor (no external deps) ────────────────────────────────────
function extractPdfText(buffer: Buffer): string {
  const latin = buffer.toString('latin1');

  // Strategy A — BT…ET text blocks
  const chunks: string[] = [];
  const re = /BT([\s\S]*?)ET/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(latin)) !== null) {
    for (const h of m[1].matchAll(/\(([^)]{0,300})\)\s*Tj/g)) chunks.push(h[1]);
    for (const h of m[1].matchAll(/\[([^\]]*)\]\s*TJ/g)) {
      for (const p of h[1].matchAll(/\(([^)]{0,300})\)/g)) chunks.push(p[1]);
    }
  }

  const fromBlocks = chunks.join(' ')
    .replace(/\\n/g, '\n').replace(/\\t/g, ' ')
    .replace(/\\([0-7]{3})/g, '').replace(/\s{3,}/g, ' ').trim();

  if (fromBlocks.replace(/\s/g, '').length > 150) return fromBlocks;

  // Strategy B — UTF-16 stream scan
  const utf16 = buffer.toString('utf16le');
  const readable16 = utf16.replace(/[^\x20-\x7E\n]/g, ' ').replace(/\s{3,}/g, ' ').trim();
  if (readable16.replace(/\s/g, '').length > 150) return readable16.slice(0, 10000);

  // Strategy C — raw ASCII extraction
  const ascii = (latin.match(/[a-zA-Z][a-zA-Z0-9 @.,\-+/#:()'"\s]{3,80}/g) ?? [])
    .filter(s => /[a-zA-Z]{3,}/.test(s)).join(' ').replace(/\s{3,}/g, ' ').trim();

  return ascii.slice(0, 10000);
}

// ─── NLP/Regex Parsing Logic ───────────────────────────────────────────────
const ACTION_VERBS = ['achieved','managed','led','developed','built','created','designed','implemented','improved','increased','reduced','resolved','delivered','launched','orchestrated','spearheaded','optimised','optimized','automated','engineered'];

const SECTION_DEFS = [
  { name: 'Contact Info',       keywords: ['phone','email','linkedin','github','portfolio','@','.com'] },
  { name: 'Summary / Profile',  keywords: ['summary','objective','profile','about','overview'] },
  { name: 'Education',          keywords: ['education','degree','university','college','bachelor','master','b.e','b.tech','b.sc','cgpa','gpa'] },
  { name: 'Work Experience',    keywords: ['experience','employment','intern','engineer','developer','analyst','manager','work'] },
  { name: 'Skills',             keywords: ['skills','technologies','technical','proficiency','tools','languages'] },
  { name: 'Projects',           keywords: ['project','portfolio','built','developed','created','implemented'] },
  { name: 'Certifications',     keywords: ['certification','certificate','certified','credential','course'] },
  { name: 'Achievements',       keywords: ['achievement','award','recognition','honor','ranked','winner','prize'] },
];

function analyzeTextLocal(text: string) {
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  const wc = words.length;

  // 1. Section presence
  const sectionScores = SECTION_DEFS.map(s => {
    // Contact info is usually implicitly there if we find emails/phones
    if (s.name === 'Contact Info') {
      const hasEmail = /@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text);
      const hasPhone = /\d{3,}[\s-]?\d{3,}[\s-]?\d{3,}/.test(text);
      return { name: s.name, present: hasEmail || hasPhone || s.keywords.some(k => lower.includes(k)) };
    }
    return { name: s.name, present: s.keywords.some(k => lower.includes(k)) };
  });

  const presentCount = sectionScores.filter(s => s.present).length;

  // 2. Action verbs
  const foundVerbs = ACTION_VERBS.filter(v => lower.includes(v));
  
  // 3. Quantification (numbers used in context of % or metrics)
  const quantMatches = text.match(/\d+\s*[%+x]?(?:\s*(?:percent|users|clients|projects|months|years|teams?))?/gi) ?? [];
  const uniqueQuant = new Set(quantMatches);

  // Calculate distinct scores
  const verbScore = Math.min(100, (foundVerbs.length / 7) * 100);
  const quantScore = Math.min(100, (uniqueQuant.size / 5) * 100);
  const lengthScore = wc >= 300 && wc <= 750 ? 100 : wc < 300 ? (wc / 300) * 100 : Math.max(55, 100 - ((wc - 750) / 200) * 18);

  // Overall out of 100
  const score = Math.max(0, Math.min(100, Math.round(
    (presentCount / SECTION_DEFS.length) * 35 +
    verbScore * 0.25 +
    quantScore * 0.25 +
    lengthScore * 0.15
  )));

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (presentCount >= 6) strengths.push('Comprehensive coverage across most key resume sections.');
  else if (presentCount >= 4) strengths.push(`${presentCount} of 8 key sections are present.`);
  if (foundVerbs.length >= 6) strengths.push(`Strong action verbs used (${foundVerbs.slice(0, 3).join(', ')}).`);
  if (uniqueQuant.size >= 3) strengths.push('Good use of metrics to quantify achievements and impact.');
  if (wc >= 300 && wc <= 750) strengths.push(`Optimal overall length (${wc} words).`);

  const missingNames = sectionScores.filter(s => !s.present).map(s => s.name);
  if (missingNames.length > 0) improvements.push(`Consider adding missing sections: ${missingNames.slice(0, 3).join(', ')}.`);
  if (foundVerbs.length < 5) improvements.push('Use more action verbs to describe experiences (e.g., achieved, reduced, optimized).');
  if (uniqueQuant.size < 3) improvements.push('Quantify your achievements more — use numbers, percentages, or scale metrics.');
  if (wc < 300) improvements.push('Your resume is short. Try expanding on your projects and experiences.');
  if (wc > 800) improvements.push('Your resume is quite long. Trim down older or less relevant roles to improve readability.');

  return {
    score,
    strengths,
    improvements,
    sectionScores,
    quantification: uniqueQuant.size >= 4 ? 'Good' : uniqueQuant.size >= 2 ? 'Moderate' : 'Low',
    actionVerbs: foundVerbs.length >= 7 ? 'Strong' : foundVerbs.length >= 4 ? 'Moderate' : 'Weak',
    wordCount: wc
  };
}

function parseResumeEntities(text: string) {
  const result: Record<string, any> = {
    name: '',
    email: '',
    phone: '',
    linkedin: '',
    github: '',
    flatSkills: '',
    bio: ''
  };

  // Extract Email
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) result.email = emailMatch[0];

  // Extract Phone
  const phoneMatch = text.match(/(?:\+?\d{1,3}[\s-]?)?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{4}/);
  if (phoneMatch) result.phone = phoneMatch[0];

  // Extract Links
  const linkMatches = text.match(/(?:https?:\/\/)?(?:www\.)?(linkedin\.com\/in\/[a-zA-Z0-9_-]+|github\.com\/[a-zA-Z0-9_-]+)/g);
  if (linkMatches) {
    linkMatches.forEach(link => {
      if (link.includes('linkedin.com')) result.linkedin = link.replace(/https?:\/\/(www\.)?/, '');
      if (link.includes('github.com')) result.github = link.replace(/https?:\/\/(www\.)?/, '');
    });
  }

  // Name heuristic (first 2-3 words of the resume text, usually capitalize)
  const lines = text.split('\\n').map(l => l.trim()).filter(l => l.length > 0);
  if (lines.length > 0) {
    const firstLine = lines[0];
    const nameMatch = firstLine.match(/^[A-Z][a-z]+\s+[A-Z][a-z]+/);
    if (nameMatch) {
      result.name = nameMatch[0];
    } else {
      // Just take the first few words if they are relatively short
      const firstFew = firstLine.split(/\s+/).slice(0, 3).join(' ');
      if (firstFew.length < 40) result.name = firstFew;
    }
  }

  // Very basic Skills extraction strategy (look for common programming languages/tools)
  const commonTech = ['Python','Java','C++','C#','JavaScript','TypeScript','React','Node.js','Express','Angular','Vue','SQL','MySQL','PostgreSQL','MongoDB','AWS','Docker','Kubernetes','Git','Linux','HTML','CSS'];
  const foundTech = commonTech.filter(tech => new RegExp(`\\b${tech.replace('.', '\\.')}\\b`, 'i').test(text));
  if (foundTech.length > 0) {
    result.flatSkills = foundTech.join(', ');
  }

  return result;
}

// ─── Route ────────────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    let text = '';
    const ct = req.headers.get('content-type') ?? '';

    if (ct.includes('multipart/form-data')) {
      const fd = await req.formData();
      const file = fd.get('file') as File | null;
      if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 });
      const buf = Buffer.from(await file.arrayBuffer());
      text = file.name.endsWith('.txt') ? buf.toString('utf-8') : extractPdfText(buf);
    } else {
      text = (await req.json()).text ?? '';
    }

    text = text.replace(/\s{4,}/g, '   ').trim().slice(0, 15000);

    if (text.replace(/\s/g, '').length < 30) {
      return NextResponse.json({
        error: 'Could not read text from this PDF. Please use "Paste text" instead.',
      }, { status: 422 });
    }

    console.log('[analyze-local] Extracted text length:', text.length);

    // Completely Local / Regex Analysis
    const analysis = analyzeTextLocal(text);
    const parsedForm = parseResumeEntities(text);

    return NextResponse.json({
      text,
      score: analysis.score,
      wordCount: analysis.wordCount,
      strengths: analysis.strengths,
      improvements: analysis.improvements,
      sectionScores: analysis.sectionScores,
      quantification: analysis.quantification,
      actionVerbs: analysis.actionVerbs,
      parsedForm,
    });

  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    console.error('[analyze-local] ERROR:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
