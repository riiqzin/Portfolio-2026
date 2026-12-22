// Don't cache one visitor's regional default for another visitor.
export const config = { runtime: 'edge' };
export default function portfolioLanguage(request) {
  const country = request.headers.get('x-vercel-ip-country');
  const portuguese = ['BR', 'PT', 'AO', 'MZ', 'CV', 'GW', 'ST', 'TL'];
  const language = !country || country === 'XX' ? null : portuguese.includes(country) ? 'pt' : ['IT', 'SM', 'VA'].includes(country) ? 'it' : 'en';
  return Response.json({ language }, { headers: { 'Cache-Control': 'private, no-store' } });
}
