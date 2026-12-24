// "Investor profile & risk": personal, nominee, contact, banking, non-financial changes, documents, KYC.
import type { Profile } from '../types';
import type { KeyValueRow } from '@/shared/components/ui';
import { KeyValueGroup } from '@/shared/components/ui';
import { DocIcon, DownloadIcon, EyeIcon } from '@/shared/components/icons';

/**
 * @param profile            data.profile
 * @param onViewRelation     (row) => void   "View" next to Nominee / UBO / POA (prototype scrolls to Connected accounts)
 * @param onViewDocument     (doc) => void
 * @param onDownloadDocument (doc) => void
 * @param onUploadDocument   () => void
 */
type Doc = Profile['documents'][number];

export interface InvestorProfileSectionProps {
  profile: Profile;
  onViewRelation?: (row: KeyValueRow) => void;
  onViewDocument?: (doc: Doc) => void;
  onDownloadDocument?: (doc: Doc) => void;
  onUploadDocument?: () => void;
  onViewBank?: (bank: Profile['banks'][number]) => void;
  onViewChange?: (change: Profile['nonFinancialChanges'][number]) => void;
  onMoreContact?: (row: KeyValueRow) => void;
}

export default function InvestorProfileSection({ profile, onViewRelation, onViewDocument, onDownloadDocument, onUploadDocument, onViewBank, onViewChange, onMoreContact }: InvestorProfileSectionProps) {
  return (
    <>
      <div className="eb">Investor Profile &amp; Risk</div>
      <div className="card" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
        <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
          <h3 className="h3">Personal Details</h3>
          <KeyValueGroup rows={profile.personal} />
          <KeyValueGroup rows={profile.nominee}
            renderAction={(r) => (r.action ? <a href="#connected" onClick={() => onViewRelation && onViewRelation(r)}>{r.action}</a> : <span />)} />
        </div>

        <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
          <h3 className="h3">Contact Details</h3>
          <KeyValueGroup rows={profile.contact}
            renderAction={(r) => (r.more ? <a href="#" onClick={(e) => { e.preventDefault(); onMoreContact && onMoreContact(r); }}>{r.more}</a> : <span />)} />
          <h3 className="h3">Bank Accounts</h3>
          <KeyValueGroup rows={profile.banks.map((b) => ({ label: b.bank, value: b.account, bank: b }))}
            renderAction={(r) => <a href="#" onClick={(e) => { e.preventDefault(); onViewBank && onViewBank(r.bank); }}>View</a>} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h3 className="h3">Non-Financial Changes</h3><span className="badge">{profile.nonFinancialChanges.length}</span>
          </div>
          <div className="grp">
            {profile.nonFinancialChanges.map((c, i) => (
              <div key={c.field} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px 12px', borderTop: i ? '1px solid #f0f1f3' : 0, fontSize: 14 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <b>{c.field}</b><span style={{ fontSize: 12, color: '#5c6e89', fontWeight: 600 }}>changed {c.date}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 4, fontWeight: 600 }}>
                    <span style={{ color: '#5c6e89', textDecoration: 'line-through' }}>{c.oldValue}</span>
                    <span aria-hidden="true" style={{ color: '#5c6e89' }}>→</span>
                    <span style={{ color: '#0a192f' }}>{c.newValue}</span>
                  </div>
                </div>
                <a href="#" style={{ fontSize: 14, fontWeight: 700 }} onClick={(e) => { e.preventDefault(); onViewChange && onViewChange(c); }}>View</a>
              </div>
            ))}
          </div>
        </div>

        {/* Documents + KYC: stacked in the 3-column layout; side by side once this column wraps to its own row */}
        <div style={{ flex: '1 1 300px', display: 'flex', flexWrap: 'wrap', alignContent: 'flex-start', gap: 16 }}>
          <div style={{ flex: '1 1 300px', minWidth: 0, border: '1px solid #eef0f2', borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h3 className="h3">Documents</h3><span className="badge">{profile.documentsTotal}</span>
              <div style={{ flex: 1 }} />
              <button className="btn" style={{ minHeight: 32 }} onClick={onUploadDocument}>↑ Upload</button>
            </div>
            {profile.documents.map((d) => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 10, border: '1px solid #eef0f2', borderRadius: 12, padding: '10px 12px' }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: '#fff8f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><DocIcon /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 800 }}>{d.name}</div>
                  <div style={{ fontSize: 12, color: '#5c6e89', fontWeight: 600 }}>{d.meta}</div>
                </div>
                <button aria-label={'View ' + d.name} style={{ border: 0, background: 'none', padding: 6 }} onClick={() => onViewDocument && onViewDocument(d)}><EyeIcon /></button>
                <button aria-label={'Download ' + d.name} style={{ border: 0, background: 'none', padding: 6 }} onClick={() => onDownloadDocument && onDownloadDocument(d)}><DownloadIcon /></button>
              </div>
            ))}
            {profile.documentsTotal > profile.documents.length ? (
              <button className="lnk" style={{ alignSelf: 'flex-start' }}>+ {profile.documentsTotal - profile.documents.length} more document</button>
            ) : null}
          </div>

          <div style={{ flex: '1 1 300px', minWidth: 0, border: '1px solid #eef0f2', borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h3 className="h3">KYC Status</h3><span className="chip Low" style={{ padding: '2px 8px', fontSize: 12 }}>✓ {profile.kyc.status}</span>
            </div>
            <div style={{ fontSize: 12, color: '#5c6e89', fontWeight: 600, marginTop: -4 }}>Last updated {profile.kyc.lastUpdated} · Source: {profile.kyc.source}</div>
            <KeyValueGroup rows={profile.kyc.rows} columns="minmax(110px,44%) 1fr" />
          </div>
        </div>
      </div>
    </>
  );
}
