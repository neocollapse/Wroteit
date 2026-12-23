'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { splitRevenue } from '@/lib/monetization';

type Status = {
  configured: boolean;
  signedIn: boolean;
  owner: boolean;
  ready: boolean;
  chapter?: { title: string; cents: number; body: string | null } | null;
};
type Props = {
  storyId?: string;
  authorId?: string;
  placement: 'support' | 'dashboard' | 'studio' | 'reader';
};
const button = 'cursor-pointer rounded-md bg-[#c0392b] px-4 py-2 text-sm text-white disabled:opacity-50';
const field = 'block w-full rounded border border-neutral-600 p-2 mt-1';
const usd = (cents: number) => '$' + (cents / 100).toFixed(2);

async function request<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await createClient().functions.invoke<T>('wroteit-payments', { body });
  if (error || !data) {
    const response = error?.context;
    const result = response instanceof Response ? await response.json().catch(() => null) : null;
    throw new Error(result?.error || 'Test payments are unavailable. Please try again later.');
  }
  return data;
}

export default function TestPayments({storyId, authorId, placement}: Props) {
  const [status,setStatus] = useState<Status | null>(null);
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);
  const [refresh,setRefresh] = useState(0);
  const [price,setPrice] = useState('2.00');
  const cents = Math.round(Number(price) * 100);
  const studio = placement === 'studio';
  const dashboard = placement === 'dashboard';

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(location.search);
    async function load() {
      const order = params.get('order');
      let notice = params.has('cancelled') ? 'Checkout cancelled.' : '';
      if (order && placement === 'support') {
        const {state} = await request<{state:string}>({ action:'confirm', order });
        notice = state==='paid' ? 'Test payment confirmed. No real money moved.'
          : state==='pending' ? 'Awaiting payment confirmation. Refresh to check again.'
          : 'This payment was reversed or expired.';
      }
      const result = await request<Status>({ action:'status', storyId, authorId });
      if (active) { setStatus(result); setMessage(notice); }
    }
    load().catch(error => { if (active) setMessage(error.message); });
    return () => { active = false; };
  }, [storyId,authorId,placement,refresh]);

  async function run(action: string, values: Record<string,unknown> = {}) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      const result = await request<{url?:string;published?:boolean}>({
        action,storyId,authorId,requestId:crypto.randomUUID(),...values,
      });
      if (result.published) { setRefresh(n => n+1); return; }
      const redirect = new URL(result.url || '');
      if (redirect.protocol !== 'https:' || !['connect.stripe.com','checkout.stripe.com'].includes(redirect.hostname)) {
        throw new Error('Unexpected redirect. Please try again.');
      }
      location.assign(redirect.href);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Please try again.');
    } finally { setBusy(false); }
  }

  if (!status) return <p className="text-sm text-neutral-400" role="status">{message || 'Checking test payments…'}</p>;
  if (!status.configured) return dashboard
    ? <p className="my-4 rounded-lg border border-neutral-700 p-4 text-sm">Stripe test mode · Awaiting platform setup. No bank details are needed.</p>
    : studio ? null : <p className="text-sm text-neutral-400">Tips are paused while test checkout is being connected.</p>;
  const chapter = status.chapter;
  const canBuy = status.ready && status.signedIn && !status.owner;
  return <div className="my-4 grid gap-3 rounded-lg border border-neutral-700 p-4">
    <strong className="text-sm text-[#f0ece4]">Stripe test mode · No real money</strong>
    {message && <p role="status">{message}</p>}
    {dashboard && status.owner && (status.ready
      ? <p>Test payouts are connected.</p>
      : <><p>Use Stripe test data only. Never enter real bank details here.</p>
          <button className={button} disabled={busy} onClick={()=>run('connect')}>Connect test payouts</button></>)}
    {studio && !status.ready && <Link href="/dashboard">Set up test payouts in your dashboard</Link>}
    {studio && status.owner && status.ready && !chapter && <form className="grid gap-3" onSubmit={e=>{
      e.preventDefault();
      const form=new FormData(e.currentTarget);
      void run('publish',{title:form.get('title'),body:form.get('body'),cents});
    }}>
      <p>Publish one sample chapter for checkout testing. It stays separate from your published chapters. Use sample text only.</p>
      <label>Test chapter title<input name="title" className={field} required maxLength={120}/></label>
      <label>Sample text<textarea name="body" className={field} required maxLength={50000}/></label>
      <label>Price in USD<input type="number" className={field} required min={1} max={100} step="0.01" value={price} onChange={e=>setPrice(e.target.value)}/></label>
      {Number.isSafeInteger(cents) && cents>=100 && cents<=10000 && <p className="text-sm">Author {usd(splitRevenue(cents).authorShareMinor)} · Wroteit {usd(splitRevenue(cents).platformFeeMinor)}</p>}
      <button className={button} disabled={busy}>Publish test chapter</button>
    </form>}
    {chapter && placement!=='reader' && <div className="grid gap-2">
      <h3>Test chapter · {chapter.title}</h3>
      {chapter.body ? <article className="whitespace-pre-wrap leading-loose">{chapter.body}</article>
        : canBuy && <button className={button} disabled={busy} onClick={()=>run('unlock',{cents:chapter.cents})}>Unlock for {usd(chapter.cents)} in test mode</button>}
    </div>}
    {!dashboard && !studio && !status.owner && (!status.ready ? <p>Test payouts are not connected yet.</p>
      : !status.signedIn ? <Link className="underline" href="/auth">Sign in to try test checkout</Link>
      : <div className="flex flex-wrap gap-3">{[2,5,10].map(amount=>
          <button key={amount} className={button} disabled={busy} onClick={()=>run('tip',{cents:amount*100})}>Test tip ${amount}</button>)}</div>)}
    {!dashboard && !studio && status.owner && <p>Use a separate reader account to try checkout.</p>}
  </div>;
}
