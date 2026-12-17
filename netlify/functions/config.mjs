// Entrega ao site os dados públicos do Supabase (a chave anon é pública por natureza).
import { json, SUPA, ANON } from '../lib/supa.mjs';

export default async () => json({ url: SUPA(), anonKey: ANON() });

export const config = { path: '/api/config' };
