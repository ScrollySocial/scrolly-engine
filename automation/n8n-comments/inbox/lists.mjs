// Email list connections for the signup page. Every signup is also kept on this server
// (inbox.json → subscribers, downloadable as CSV), so the built-in list works with no
// email tool at all. EMAIL_LIST picks where signups go as well:
//   builtin (default when no key is set), mailerlite, kit, mailchimp, beehiiv, flodesk, klaviyo,
//   activecampaign, brevo, getresponse, systeme, webhook.
// Each tool does one thing here: "add this email and put it in this group / tag / audience /
// publication / segment". Request shapes checked in each tool's own API docs on 2026-10-23.
// Klaviyo, ActiveCampaign, Brevo, GetResponse and systeme.io added 2026-12-17 (docs read that day).
// Answers to a keyword's questions go along too (checked in the docs 2026-10-29): a custom field in
// MailerLite, beehiiv, Flodesk, ActiveCampaign, Brevo, GetResponse and systeme.io, a profile property
// in Klaviyo (all made the first time they're needed), a "field: answer" tag in Kit and Mailchimp. That part never costs a signup: if the tool refuses it, the email still goes in.
// No npm packages. Base URLs are settings so tests can point them at test/mock-apis.mjs.
import { createHash, createHmac } from 'node:crypto';

const env = (k, d = '') => (process.env[k] ?? '').trim() || d;
const md5 = (s) => createHash('md5').update(s).digest('hex');
const basic = (user, pass = '') => `Basic ${Buffer.from(`${user}:${pass}`).toString('base64')}`;

// The answers as { field, value }; field is the short name the owner gave the question ("sews").
const answerPairs = (s) => (s.answers || []).filter((a) => a.field && a.a).map((a) => ({ field: a.field, value: a.a }));
const answerTag = (p) => `${p.field}: ${p.value}`.slice(0, 100);
async function tryAnswers(s, fn, fallback) {
  const pairs = answerPairs(s);
  if (!pairs.length) return fallback;
  try {
    return await fn(pairs);
  } catch (e) {
    s.answersError = String(e.message || e).slice(0, 300);
    return fallback;
  }
}
// Field keys and ids already looked up or made, so each is made once (tool:list:name → key).
const fieldCache = new Map();
async function cachedField(id, make) {
  if (!fieldCache.has(id)) fieldCache.set(id, await make());
  return fieldCache.get(id);
}
async function call(name, base, method, path, headers, body) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'User-Agent': 'ChatManager (self-hosted)', ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {}
  if (!res.ok) {
    const why = data.message || data.detail || data.title || data.errors?.[0]?.message || data.errors?.[0]?.detail || data.errors?.[0]?.title || (Array.isArray(data.errors) ? data.errors.join(', ') : '') || text.slice(0, 200);
    const err = new Error(`${name} answered ${res.status}${why ? `: ${why}` : ''}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// label: what one keyword's "list" is called in that tool. canCreate: the dashboard can make a new one.
const PROVIDERS = {
  builtin: {
    name: 'Built-in list',
    label: '',
    needsTarget: false,
    connected: () => true,
    add: async () => {},
  },

  webhook: {
    name: 'Webhook (Zapier, Make, n8n and others)',
    label: '',
    needsTarget: false,
    // https anywhere, or plain http to this server's own n8n (http://n8n:5678/webhook/…, never leaves the server).
    connected: () => /^https:\/\/\S+$/.test(env('LIST_WEBHOOK_URL')) || /^http:\/\/(localhost|n8n)[:/]/.test(env('LIST_WEBHOOK_URL')),
    // One POST per signup. With LIST_WEBHOOK_SECRET set, X-Signature is sha256=<HMAC of the body>.
    add: async (s) => {
      const body = JSON.stringify({ event: 'signup', email: s.email, keyword: s.keyword, freebie: s.freebie, platform: s.platform, consent: s.consent, signedUpAt: s.at, answers: s.answers || [], test: !!s.test });
      const headers = { 'Content-Type': 'application/json', 'User-Agent': 'ChatManager (self-hosted)' };
      if (env('LIST_WEBHOOK_SECRET')) headers['X-Signature'] = `sha256=${createHmac('sha256', env('LIST_WEBHOOK_SECRET')).update(body).digest('hex')}`;
      const res = await fetch(env('LIST_WEBHOOK_URL'), { method: 'POST', headers, body });
      if (!res.ok) throw new Error(`The webhook answered ${res.status}`);
    },
  },

  mailerlite: {
    name: 'MailerLite',
    label: 'group',
    needsTarget: true,
    canCreate: true,
    connected: () => !!env('MAILERLITE_API_KEY'),
    req(method, path, body) {
      return call('MailerLite', env('MAILERLITE_BASE', 'https://connect.mailerlite.com/api'), method, path, { Authorization: `Bearer ${env('MAILERLITE_API_KEY')}` }, body);
    },
    async targets() {
      const d = await this.req('GET', '/groups?limit=100&sort=name');
      return (d.data || []).map((g) => ({ id: String(g.id), name: g.name }));
    },
    async create(name) {
      const g = (await this.req('POST', '/groups', { name })).data || {};
      return { id: String(g.id), name: g.name };
    },
    // POST /subscribers adds or updates, and only ever adds groups; fields go in by key.
    async add(s) {
      const fields = await tryAnswers(s, async (pairs) => {
        const out = {};
        for (const p of pairs) out[await this.fieldKey(p.field)] = p.value;
        return out;
      }, {});
      await this.req('POST', '/subscribers', { email: s.email, groups: [s.listId], status: 'active', ...(Object.keys(fields).length ? { fields } : {}) });
    },
    fieldKey(name) {
      return cachedField(`mailerlite:${name.toLowerCase()}`, async () => {
        const found = ((await this.req('GET', `/fields?limit=100&filter[keyword]=${encodeURIComponent(name)}`)).data || []).find((f) => String(f.name).toLowerCase() === name.toLowerCase());
        const key = found?.key || ((await this.req('POST', '/fields', { name, type: 'text' })).data || {}).key;
        if (!key) throw new Error(`MailerLite didn't make the field "${name}"`);
        return key;
      });
    },
    // The keyword page's extra panel: group size and the email sequences that group starts.
    async detail(id) {
      const g = (await this.req('GET', `/groups/${id}`)).data || {};
      const autos = (await this.req('GET', '/automations?limit=100')).data || [];
      const starts = autos.filter((a) => (a.triggers || []).some((t) => (t.group_ids || []).map(String).includes(String(id))));
      return {
        group: { id: String(g.id), name: g.name, active: g.active_count ?? 0, url: `https://dashboard.mailerlite.com/groups/${id}` },
        automations: starts.map((a) => ({ id: String(a.id), name: a.name, enabled: !!a.enabled, emails: a.emails_count ?? 0, sent: a.stats?.sent ?? 0, openRate: a.stats?.open_rate?.string ?? a.stats?.open_rate ?? null, url: `https://dashboard.mailerlite.com/automations/${a.id}` })),
      };
    },
  },

  // Kit (ConvertKit) v4: the subscriber is created first, then tagged (tagging needs an existing subscriber).
  kit: {
    name: 'Kit',
    label: 'tag',
    needsTarget: true,
    canCreate: true,
    connected: () => !!env('KIT_API_KEY'),
    req(method, path, body) {
      return call('Kit', env('KIT_BASE', 'https://api.kit.com'), method, path, { 'X-Kit-Api-Key': env('KIT_API_KEY') }, body);
    },
    async targets() {
      const d = await this.req('GET', '/v4/tags?per_page=1000');
      return (d.tags || []).map((t) => ({ id: String(t.id), name: t.name }));
    },
    async create(name) {
      const t = (await this.req('POST', '/v4/tags', { name })).tag || {};
      return { id: String(t.id), name: t.name };
    },
    async add(s) {
      await this.req('POST', '/v4/subscribers', { email_address: s.email, state: 'active' });
      await this.req('POST', `/v4/tags/${encodeURIComponent(s.listId)}/subscribers`, { email_address: s.email });
      // Creating a tag that exists returns it (matched ignoring case), so this is safe every time.
      await tryAnswers(s, async (pairs) => {
        for (const p of pairs) {
          const t = (await this.req('POST', '/v4/tags', { name: answerTag(p) })).tag || {};
          if (!t.id) throw new Error(`Kit didn't make the tag "${answerTag(p)}"`);
          await this.req('POST', `/v4/tags/${t.id}/subscribers`, { email_address: s.email });
        }
      });
    },
  },

  // Mailchimp Marketing API v3: the key ends in the data center (…-us21). Add or update the member,
  // then tag them with the keyword (tags sent with the member are ignored for existing members).
  mailchimp: {
    name: 'Mailchimp',
    label: 'audience',
    needsTarget: true,
    canCreate: false,
    connected: () => /-[a-z]+\d+$/.test(env('MAILCHIMP_API_KEY')),
    req(method, path, body) {
      const key = env('MAILCHIMP_API_KEY');
      const base = env('MAILCHIMP_BASE', `https://${key.split('-').pop()}.api.mailchimp.com/3.0`);
      return call('Mailchimp', base, method, path, { Authorization: basic('chatmanager', key) }, body);
    },
    async targets() {
      const d = await this.req('GET', '/lists?count=100&fields=lists.id,lists.name');
      return (d.lists || []).map((l) => ({ id: String(l.id), name: l.name }));
    },
    async add(s) {
      const hash = md5(s.email.toLowerCase());
      await this.req('PUT', `/lists/${encodeURIComponent(s.listId)}/members/${hash}`, { email_address: s.email, status_if_new: 'subscribed' });
      await this.req('POST', `/lists/${encodeURIComponent(s.listId)}/members/${hash}/tags`, { tags: [{ name: `freebie-${s.keyword}`, status: 'active' }] });
      // Mailchimp makes a tag the first time it's used.
      await tryAnswers(s, (pairs) => this.req('POST', `/lists/${encodeURIComponent(s.listId)}/members/${hash}/tags`, { tags: pairs.map((p) => ({ name: answerTag(p), status: 'active' })) }));
    },
  },

  // beehiiv v2: subscribers join a publication; the keyword goes in utm_campaign so it shows in their reports.
  beehiiv: {
    name: 'beehiiv',
    label: 'publication',
    needsTarget: true,
    canCreate: false,
    connected: () => !!env('BEEHIIV_API_KEY'),
    req(method, path, body) {
      return call('beehiiv', env('BEEHIIV_BASE', 'https://api.beehiiv.com'), method, path, { Authorization: `Bearer ${env('BEEHIIV_API_KEY')}` }, body);
    },
    async targets() {
      const d = await this.req('GET', '/v2/publications?limit=100');
      return (d.data || []).map((p) => ({ id: String(p.id), name: p.name }));
    },
    // Custom fields must exist first (beehiiv quietly drops unknown ones), so they're made if missing.
    async add(s) {
      const pub = encodeURIComponent(s.listId);
      const custom = await tryAnswers(s, async (pairs) => {
        for (const p of pairs) {
          await cachedField(`beehiiv:${s.listId}:${p.field.toLowerCase()}`, async () => {
            const have = ((await this.req('GET', `/v2/publications/${pub}/custom_fields?limit=100`)).data || []).find((f) => String(f.display).toLowerCase() === p.field.toLowerCase());
            return have?.display || ((await this.req('POST', `/v2/publications/${pub}/custom_fields`, { kind: 'string', display: p.field })).data || {}).display || p.field;
          });
        }
        return pairs.map((p) => ({ name: p.field, value: p.value }));
      }, []);
      const d = await this.req('POST', `/v2/publications/${pub}/subscriptions`, {
        email: s.email,
        reactivate_existing: false,
        send_welcome_email: true,
        utm_source: (s.platform || 'instagram').toLowerCase(),
        utm_medium: 'chat-manager',
        utm_campaign: s.keyword,
        ...(custom.length ? { custom_fields: custom } : {}),
      });
      const warn = d.warnings || d.data?.warnings;
      if (custom.length && Array.isArray(warn) && warn.length) s.answersError = `beehiiv: ${warn.map((w) => w.message || w).join(', ')}`.slice(0, 300);
    },
  },

  // Flodesk v1: the API key is the Basic-auth username with an empty password; segments by id.
  flodesk: {
    name: 'Flodesk',
    label: 'segment',
    needsTarget: true,
    canCreate: true,
    connected: () => !!env('FLODESK_API_KEY'),
    req(method, path, body) {
      return call('Flodesk', env('FLODESK_BASE', 'https://api.flodesk.com'), method, path, { Authorization: basic(env('FLODESK_API_KEY')) }, body);
    },
    async targets() {
      const d = await this.req('GET', '/v1/segments?per_page=100');
      return (d.data || []).map((g) => ({ id: String(g.id), name: g.name }));
    },
    async create(name) {
      const g = await this.req('POST', '/v1/segments', { name });
      return { id: String(g.id), name: g.name };
    },
    // POST /v1/subscribers adds or updates; custom fields go in by key (made from a label if missing).
    async add(s) {
      const custom = await tryAnswers(s, async (pairs) => {
        const out = {};
        for (const p of pairs) {
          const key = await cachedField(`flodesk:${p.field.toLowerCase()}`, async () => {
            const all = await this.req('GET', '/v1/custom-fields/all');
            const have = (Array.isArray(all) ? all : all.data || []).find((f) => String(f.label).toLowerCase() === p.field.toLowerCase());
            return have?.key || (await this.req('POST', '/v1/custom-fields', { label: p.field })).key;
          });
          if (!key) throw new Error(`Flodesk didn't make the field "${p.field}"`);
          out[key] = p.value;
        }
        return out;
      }, {});
      await this.req('POST', '/v1/subscribers', { email: s.email, segment_ids: [s.listId], ...(Object.keys(custom).length ? { custom_fields: custom } : {}) });
    },
  },
  // Klaviyo (revision 2026-10-15): subscribing goes through a bulk job (202, no body) that gives email
  // marketing consent and follows the list's own double opt-in setting. Answers become profile
  // properties via profile-import, a separate call, so they never cost the signup.
  klaviyo: {
    name: 'Klaviyo',
    label: 'list',
    needsTarget: true,
    canCreate: true,
    connected: () => !!env('KLAVIYO_API_KEY'),
    req(method, path, body) {
      const t = 'application/vnd.api+json';
      return call('Klaviyo', env('KLAVIYO_BASE', 'https://a.klaviyo.com'), method, path, { Authorization: `Klaviyo-API-Key ${env('KLAVIYO_API_KEY')}`, revision: '2026-10-15', Accept: t, 'Content-Type': t }, body);
    },
    // 10 lists a page at most; follow the cursor for up to 30 pages.
    async targets() {
      const out = [];
      let cursor = '';
      for (let i = 0; i < 30; i++) {
        const d = await this.req('GET', `/api/lists?page[size]=10&fields[list]=name${cursor ? `&page[cursor]=${encodeURIComponent(cursor)}` : ''}`);
        for (const l of d.data || []) out.push({ id: String(l.id), name: l.attributes?.name || String(l.id) });
        const next = d.links?.next;
        cursor = next ? new URL(next, 'http://x').searchParams.get('page[cursor]') || '' : '';
        if (!cursor) break;
      }
      return out;
    },
    async create(name) {
      const l = (await this.req('POST', '/api/lists', { data: { type: 'list', attributes: { name } } })).data || {};
      return { id: String(l.id), name: l.attributes?.name || name };
    },
    async add(s) {
      await this.req('POST', '/api/profile-subscription-bulk-create-jobs', {
        data: {
          type: 'profile-subscription-bulk-create-job',
          attributes: {
            custom_source: `Chat Manager ${s.keyword}`.slice(0, 100),
            profiles: { data: [{ type: 'profile', attributes: { email: s.email, subscriptions: { email: { marketing: { consent: 'SUBSCRIBED' } } } } }] },
          },
          relationships: { list: { data: { type: 'list', id: s.listId } } },
        },
      });
      await tryAnswers(s, (pairs) => this.req('POST', '/api/profile-import', {
        data: { type: 'profile', attributes: { email: s.email, properties: Object.fromEntries(pairs.map((p) => [p.field, p.value])) } },
      }));
    },
  },

  // ActiveCampaign v3: each account has its own API address (Settings → Developer). Sync the contact,
  // then put them on the list (status 1 = active). Answers go in text fields attached to all lists.
  activecampaign: {
    name: 'ActiveCampaign',
    label: 'list',
    needsTarget: true,
    canCreate: true,
    connected: () => /^(https:\/\/\S+|http:\/\/localhost[:/]\S*)$/.test(env('ACTIVECAMPAIGN_URL')) && !!env('ACTIVECAMPAIGN_API_KEY'),
    req(method, path, body) {
      const base = `${env('ACTIVECAMPAIGN_URL').replace(/\/+$/, '').replace(/\/api\/3$/, '')}/api/3`;
      return call('ActiveCampaign', base, method, path, { 'Api-Token': env('ACTIVECAMPAIGN_API_KEY') }, body);
    },
    async targets() {
      const d = await this.req('GET', '/lists?limit=100');
      return (d.lists || []).map((l) => ({ id: String(l.id), name: l.name }));
    },
    async create(name) {
      const l = (await this.req('POST', '/lists', { list: { name } })).list || {};
      return { id: String(l.id), name: l.name || name };
    },
    async add(s) {
      const c = (await this.req('POST', '/contact/sync', { contact: { email: s.email } })).contact || {};
      if (!c.id) throw new Error("ActiveCampaign didn't return the contact");
      await this.req('POST', '/contactLists', { contactList: { list: s.listId, contact: c.id, status: 1 } });
      await tryAnswers(s, async (pairs) => {
        const fieldValues = [];
        for (const p of pairs) {
          const id = await cachedField(`activecampaign:${p.field.toLowerCase()}`, async () => {
            const have = ((await this.req('GET', `/fields?filters[title]=${encodeURIComponent(p.field)}`)).fields || []).find((f) => String(f.title).toLowerCase() === p.field.toLowerCase());
            if (have) return String(have.id);
            const f = (await this.req('POST', '/fields', { field: { title: p.field, type: 'text', visible: 1 } })).field || {};
            if (!f.id) throw new Error(`ActiveCampaign didn't make the field "${p.field}"`);
            await this.req('POST', '/fieldRels', { fieldRel: { field: f.id, relid: 0 } });
            return String(f.id);
          });
          fieldValues.push({ field: id, value: p.value });
        }
        await this.req('POST', '/contact/sync', { contact: { email: s.email, fieldValues } });
      });
    },
  },

  // Brevo v3: add or update the contact on the list. Answers go in text attributes, whose names
  // Brevo wants in capitals ("sews" → SEWS); they're made first because Brevo only takes known ones.
  brevo: {
    name: 'Brevo',
    label: 'list',
    needsTarget: true,
    canCreate: true,
    connected: () => !!env('BREVO_API_KEY'),
    req(method, path, body) {
      return call('Brevo', env('BREVO_BASE', 'https://api.brevo.com/v3'), method, path, { 'api-key': env('BREVO_API_KEY') }, body);
    },
    async targets() {
      const d = await this.req('GET', '/contacts/lists?limit=50&sort=asc');
      return (d.lists || []).map((l) => ({ id: String(l.id), name: l.name }));
    },
    // A Brevo list lives in a folder: the first one, or a "Chat Manager" folder if there are none.
    async create(name) {
      let folderId = ((await this.req('GET', '/contacts/folders?limit=10&sort=asc')).folders || [])[0]?.id;
      if (!folderId) folderId = (await this.req('POST', '/contacts/folders', { name: 'Chat Manager' })).id;
      const l = await this.req('POST', '/contacts/lists', { name, folderId });
      return { id: String(l.id), name };
    },
    attrName: (field) => field.toUpperCase().replace(/[^A-Z0-9_]+/g, '_').replace(/^[^A-Z]+/, '').slice(0, 50) || 'ANSWER',
    async add(s) {
      await this.req('POST', '/contacts', { email: s.email, listIds: [Number(s.listId)], updateEnabled: true });
      await tryAnswers(s, async (pairs) => {
        const attributes = {};
        for (const p of pairs) {
          const n = this.attrName(p.field);
          await cachedField(`brevo:${n}`, async () => {
            const have = ((await this.req('GET', '/contacts/attributes')).attributes || []).some((a) => a.category === 'normal' && a.name === n);
            if (!have) await this.req('POST', `/contacts/attributes/normal/${encodeURIComponent(n)}`, { type: 'text' });
            return n;
          });
          attributes[n] = p.value;
        }
        await this.req('POST', '/contacts', { email: s.email, attributes, updateEnabled: true });
      });
    },
  },

  // GetResponse v3: lists are "campaigns". A new contact answers 202 (queued; a list set to double
  // opt-in emails them to confirm first). Already on the list → 409, which is fine: their answers
  // are then put on the existing contact. Answers go in text custom fields (lowercase names).
  getresponse: {
    name: 'GetResponse',
    label: 'list',
    needsTarget: true,
    canCreate: true,
    connected: () => !!env('GETRESPONSE_API_KEY'),
    req(method, path, body) {
      return call('GetResponse', env('GETRESPONSE_BASE', 'https://api.getresponse.com/v3'), method, path, { 'X-Auth-Token': `api-key ${env('GETRESPONSE_API_KEY')}` }, body);
    },
    async targets() {
      const d = await this.req('GET', '/campaigns?perPage=100&fields=campaignId,name');
      return (Array.isArray(d) ? d : []).map((c) => ({ id: String(c.campaignId), name: c.name }));
    },
    async create(name) {
      const c = await this.req('POST', '/campaigns', { name });
      return { id: String(c.campaignId), name: c.name || name };
    },
    fieldName: (field) => field.toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 32) || 'answer',
    async customValues(pairs) {
      const out = [];
      for (const p of pairs) {
        const n = this.fieldName(p.field);
        const id = await cachedField(`getresponse:${n}`, async () => {
          const have = await this.req('GET', `/custom-fields?query[name]=${encodeURIComponent(n)}&fields=customFieldId,name`);
          const found = (Array.isArray(have) ? have : []).find((f) => f.name === n);
          if (found) return found.customFieldId;
          const f = await this.req('POST', '/custom-fields', { name: n, type: 'text', hidden: false, values: [] });
          if (!f.customFieldId) throw new Error(`GetResponse didn't make the field "${n}"`);
          return f.customFieldId;
        });
        out.push({ customFieldId: id, value: [String(p.value)] });
      }
      return out;
    },
    async add(s) {
      const base = { email: s.email, campaign: { campaignId: s.listId } };
      const custom = await tryAnswers(s, (pairs) => this.customValues(pairs), []);
      try {
        await this.req('POST', '/contacts', custom.length ? { ...base, customFieldValues: custom } : base);
      } catch (e) {
        if (e.status === 409) {
          // Already on this list: put the answers on the contact they already are.
          if (custom.length) {
            await tryAnswers(s, async () => {
              const found = await this.req('GET', `/contacts?query[email]=${encodeURIComponent(s.email)}&query[campaignId]=${encodeURIComponent(s.listId)}&fields=contactId`);
              const id = (Array.isArray(found) ? found : [])[0]?.contactId;
              if (!id) throw new Error('GetResponse: the contact is on the list but not found yet (maybe still waiting to confirm)');
              await this.req('POST', `/contacts/${encodeURIComponent(id)}`, { customFieldValues: custom });
            });
          }
          return;
        }
        // The answers may be what it refused: try once more with the email alone.
        if (!custom.length || e.status >= 500) throw e;
        await this.req('POST', '/contacts', base);
        s.answersError = String(e.message || e).slice(0, 300);
      }
    },
  },

  // systeme.io: tags are the lists (a tag can start an automation rule or workflow). Find or make
  // the contact by email, then tag it. Answers go in contact fields (slug: letters, digits, _).
  systeme: {
    name: 'systeme.io',
    label: 'tag',
    needsTarget: true,
    canCreate: true,
    connected: () => !!env('SYSTEME_API_KEY'),
    req(method, path, body, headers = {}) {
      return call('systeme.io', env('SYSTEME_BASE', 'https://api.systeme.io/api'), method, path, { 'X-API-Key': env('SYSTEME_API_KEY'), ...headers }, body);
    },
    async targets() {
      const out = [];
      let after = '';
      for (let i = 0; i < 20; i++) {
        const d = await this.req('GET', `/tags?limit=100${after ? `&startingAfter=${after}` : ''}`);
        const items = d.items || [];
        for (const t of items) out.push({ id: String(t.id), name: t.name });
        if (!d.hasMore || !items.length) break;
        after = items.at(-1).id;
      }
      return out;
    },
    async create(name) {
      const t = await this.req('POST', '/tags', { name: name.slice(0, 64) });
      return { id: String(t.id), name: t.name || name };
    },
    slug: (field) => field.toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60) || 'answer',
    async add(s) {
      let c = ((await this.req('GET', `/contacts?email=${encodeURIComponent(s.email)}&limit=10`)).items || [])[0];
      if (!c) c = await this.req('POST', '/contacts', { email: s.email });
      if (!c?.id) throw new Error("systeme.io didn't return the contact");
      if (!(c.tags || []).some((t) => String(t.id) === String(s.listId))) await this.req('POST', `/contacts/${c.id}/tags`, { tagId: Number(s.listId) });
      await tryAnswers(s, async (pairs) => {
        const fields = [];
        for (const p of pairs) {
          const slug = this.slug(p.field);
          await cachedField(`systeme:${slug}`, async () => {
            const have = ((await this.req('GET', '/contact_fields')).items || []).some((f) => f.slug === slug);
            if (!have) await this.req('POST', '/contact_fields', { fieldName: p.field, slug });
            return slug;
          });
          fields.push({ slug, value: p.value });
        }
        await this.req('PATCH', `/contacts/${c.id}`, { fields }, { 'Content-Type': 'application/merge-patch+json' });
      });
    },
  },
};

// Which tool signups go to. Mercedes's server predates EMAIL_LIST, so a MailerLite key alone means MailerLite.
export function providerId() {
  const chosen = env('EMAIL_LIST').toLowerCase();
  if (PROVIDERS[chosen]) return chosen;
  return env('MAILERLITE_API_KEY') ? 'mailerlite' : 'builtin';
}
export function provider() {
  const id = providerId();
  return { id, ...PROVIDERS[id] };
}
// What the dashboard shows about the connection (no keys).
export function listInfo() {
  const p = provider();
  return { id: p.id, name: p.name, label: p.label, needsTarget: p.needsTarget, canCreate: !!p.canCreate, connected: p.connected(), hasDetail: !!p.detail };
}
export const PROVIDER_IDS = Object.keys(PROVIDERS);
