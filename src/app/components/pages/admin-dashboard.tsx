import { useState, useEffect, useCallback } from 'react';
import { DollarSign, Users, TrendingUp, FileText, Globe } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Skeleton } from '../ui/skeleton';
import { api, type OperatorProfile, type AuditLogEntry } from '../../../lib/api';

// Modular tab components
import { AdminHeader } from './admin/AdminHeader';
import { OperatorsTab } from './admin/OperatorsTab';
import { AuditLogTab } from './admin/AuditLogTab';
import { CommissionTab } from './admin/CommissionTab';
import { ReasonModal } from './admin/ReasonModal';
import { PaymentsTab } from './admin/PaymentsTab';
import { AnalyticsTab } from './admin/AnalyticsTab';
import { SettingsTab } from './admin/SettingsTab';
import { OperatorDetailModal } from './admin/OperatorDetailModal';
import { WebsiteManagerTab } from './admin/WebsiteManagerTab';
import { EnquiryTab } from './admin/EnquiryTab';
import { PackageManagerTab } from './admin/PackageManagerTab';
import { PricingManagerTab } from './admin/PricingManagerTab';

type StatusFilter = 'all' | 'pending' | 'active' | 'suspended' | 'rejected';
interface RevenueData { totalPaid: number; count: number; }

// ── KPI Card ──────────────────────────────────────────────────────────────────
interface KpiCardProps {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon: React.ReactNode;
}

function KpiCard({ label, value, sub, icon }: KpiCardProps) {
  return (
    <Card className="bg-white border border-slate-200 hover:shadow-sm transition-shadow duration-200">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5 leading-tight tabular-nums">
              {value}
            </div>
            {sub && <div className="text-xs text-slate-400 mt-1">{sub}</div>}
          </div>
          <div className="w-9 h-9 bg-slate-100 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ── KPI Skeleton ──────────────────────────────────────────────────────────────
function KpiSkeleton() {
  return (
    <Card className="border border-slate-200">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-2 w-24" />
          </div>
          <Skeleton className="w-9 h-9 rounded-lg shrink-0" />
        </div>
      </CardContent>
    </Card>
  );
}

// ── Tab trigger helper ────────────────────────────────────────────────────────
function AdminTab({ value, children }: { value: string; children: React.ReactNode }) {
  return (
    <TabsTrigger
      value={value}
      className="data-[state=active]:bg-[#1e3a8a] data-[state=active]:text-white data-[state=active]:shadow-sm rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all duration-150 whitespace-nowrap"
    >
      {children}
    </TabsTrigger>
  );
}

// ── Main Dashboard ─────────────────────────────────────────────────────────────
export function AdminDashboard() {
  // Revenue
  const [revenue, setRevenue] = useState<RevenueData | null>(null);
  const [revenueLoading, setRevenueLoading] = useState(true);

  // Operators
  const [operators, setOperators] = useState<OperatorProfile[]>([]);
  const [operatorTotal, setOperatorTotal] = useState(0);
  const [operatorsLoading, setOperatorsLoading] = useState(true);
  const [operatorsError, setOperatorsError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Commission editor
  const [editingCommission, setEditingCommission] = useState<string | null>(null);
  const [commissionValue, setCommissionValue] = useState('');

  // Reject/Suspend reason modal
  const [reasonModal, setReasonModal] = useState<{ id: string; type: 'reject' | 'suspend' } | null>(null);
  const [reasonText, setReasonText] = useState('');

  // Audit logs (lazy)
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditLoaded, setAuditLoaded] = useState(false);

  // Active tab
  const [activeTab, setActiveTab] = useState('operators');

  // Operator detail modal
  const [detailOperatorId, setDetailOperatorId] = useState<string | null>(null);

  // Enquiries (to support badge count)
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);

  // ── Data Fetching ────────────────────────────────────────────────────────

  const fetchRevenue = useCallback(async () => {
    try {
      const data = await api.getRevenue();
      setRevenue(data);
    } catch { /* silent */ }
    finally { setRevenueLoading(false); }
  }, []);

  const fetchOperators = useCallback(async () => {
    setOperatorsLoading(true);
    setOperatorsError(null);
    try {
      const result = await api.getOperators({
        status: statusFilter === 'all' ? undefined : statusFilter,
        search: searchQuery || undefined,
        limit: 100,
      });
      setOperators(result.operators);
      setOperatorTotal(result.pagination.total);
    } catch (err: unknown) {
      setOperatorsError((err as { message?: string })?.message || 'Failed to load operators');
    } finally {
      setOperatorsLoading(false);
    }
  }, [statusFilter, searchQuery]);

  const fetchAuditLogs = useCallback(async () => {
    if (auditLoaded) return;
    setAuditLoading(true);
    try {
      const result = await api.getAuditLogs({ limit: 50 });
      setAuditLogs(result.logs);
      setAuditLoaded(true);
    } catch { /* silent */ }
    finally { setAuditLoading(false); }
  }, [auditLoaded]);

  const fetchEnquiries = useCallback(async () => {
    setEnquiriesLoading(true);
    try {
      const response = await api.getEnquiries(); // Assuming it exists or I'll add it to api.ts
      setEnquiries(response.data);
    } catch { /* silent */ }
    finally { setEnquiriesLoading(false); }
  }, []);

  useEffect(() => { fetchRevenue(); }, [fetchRevenue]);
  useEffect(() => { fetchOperators(); }, [fetchOperators]);
  useEffect(() => {
    if (activeTab === 'enquiries') fetchEnquiries();
  }, [activeTab, fetchEnquiries]);

  // Initial fetch for badge
  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  // ── Actions ──────────────────────────────────────────────────────────────

  const handleApprove = async (id: string) => {
    setActionLoading(id + ':approve');
    try {
      await api.approveOperator(id, 10);
      await fetchOperators(); await fetchRevenue();
    } catch (err: unknown) {
      alert((err as { message?: string })?.message || 'Failed to approve');
    } finally { setActionLoading(null); }
  };

  const handleUnsuspend = async (id: string) => {
    setActionLoading(id + ':unsuspend');
    try { await api.unsuspendOperator(id); await fetchOperators(); }
    catch (err: unknown) { alert((err as { message?: string })?.message || 'Failed to reactivate'); }
    finally { setActionLoading(null); }
  };

  const handleBlock = async (id: string) => {
    setActionLoading(id + ':block');
    try { await api.blockOperator(id); await fetchOperators(); }
    catch { alert('Failed to block'); }
    finally { setActionLoading(null); }
  };

  const handleUnblock = async (id: string) => {
    setActionLoading(id + ':unblock');
    try { await api.unblockOperator(id); await fetchOperators(); }
    catch { alert('Failed to unblock'); }
    finally { setActionLoading(null); }
  };

  const handleReasonSubmit = async () => {
    if (!reasonModal || !reasonText.trim()) return;
    const { id, type } = reasonModal;
    setActionLoading(id + ':' + type);
    try {
      if (type === 'reject') await api.rejectOperator(id, reasonText);
      else await api.suspendOperator(id, reasonText);
      setReasonModal(null); setReasonText('');
      await fetchOperators();
    } catch (err: unknown) {
      alert((err as { message?: string })?.message || 'Action failed');
    } finally { setActionLoading(null); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete operator "${name}"? This is irreversible.`)) return;
    setActionLoading(id + ':delete');
    try { await api.deleteOperator(id); await fetchOperators(); }
    catch (err: unknown) { alert((err as { message?: string })?.message || 'Failed to delete'); }
    finally { setActionLoading(null); }
  };

  const handlePasswordReset = async (id: string) => {
    setActionLoading(id + ':reset');
    try {
      const result = await api.triggerPasswordReset(id);
      alert(`Password reset link for ${result.email}:\n${result.resetLink}`);
    } catch (err: unknown) { alert((err as { message?: string })?.message || 'Failed'); }
    finally { setActionLoading(null); }
  };

  const handleCommissionSave = async (id: string) => {
    const rate = parseFloat(commissionValue);
    if (isNaN(rate) || rate < 0 || rate > 100) { alert('Enter a valid rate 0–100'); return; }
    setActionLoading(id + ':commission');
    try {
      await api.updateOperatorCommission(id, rate);
      setEditingCommission(null); await fetchOperators();
    } catch (err: unknown) { alert((err as { message?: string })?.message || 'Failed'); }
    finally { setActionLoading(null); }
  };

  // ── Counts ───────────────────────────────────────────────────────────────
  const pendingCount = operators.filter((o) => o.status === 'pending').length;
  const activeCount = operators.filter((o) => o.status === 'active').length;
  const fmt = (n: number) => {
    if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
    if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
    if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`;
    return `₹${n}`;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Modals */}
      {reasonModal && (
        <ReasonModal
          type={reasonModal.type}
          reasonText={reasonText}
          onReasonChange={setReasonText}
          onConfirm={handleReasonSubmit}
          onCancel={() => { setReasonModal(null); setReasonText(''); }}
          loading={!!actionLoading}
        />
      )}

      {detailOperatorId && (
        <OperatorDetailModal
          operatorId={detailOperatorId}
          onClose={() => setDetailOperatorId(null)}
          onApprove={handleApprove}
          onSuspendRequest={(id) => setReasonModal({ id, type: 'suspend' })}
          onPasswordReset={handlePasswordReset}
          actionLoading={actionLoading}
        />
      )}

      {/* Sticky Header */}
      <AdminHeader />

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 max-w-7xl">

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {revenueLoading || operatorsLoading ? (
            <>
              <KpiSkeleton />
              <KpiSkeleton />
              <KpiSkeleton />
              <KpiSkeleton />
            </>
          ) : (
            <>
              <KpiCard
                label="Total Revenue"
                value={fmt(revenue?.totalPaid || 0)}
                sub="All-time platform revenue"
                icon={<DollarSign className="h-4 w-4 text-slate-500" />}
              />
              <KpiCard
                label="Active Operators"
                value={activeCount}
                sub={pendingCount > 0
                  ? <span className="text-amber-600 font-medium">{pendingCount} pending review</span>
                  : 'All approved'}
                icon={<Users className="h-4 w-4 text-slate-500" />}
              />
              <KpiCard
                label="Pending Review"
                value={pendingCount}
                sub="Awaiting approval"
                icon={<TrendingUp className="h-4 w-4 text-slate-500" />}
              />
              <KpiCard
                label="Total Payments"
                value={(revenue?.count ?? 0).toLocaleString()}
                sub="Successful transactions"
                icon={<FileText className="h-4 w-4 text-slate-500" />}
              />
            </>
          )}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-5">
          {/* Tab List — scrollable on mobile */}
          <div className="overflow-x-auto -mx-1 px-1">
            <TabsList className="bg-white border border-slate-200 shadow-sm inline-flex gap-0.5 p-1 rounded-xl h-auto min-w-max">
              <AdminTab value="operators">
                Operators
                {pendingCount > 0 && (
                  <span className="ml-1.5 bg-amber-500 text-white text-[10px] font-bold rounded-full px-1.5 py-0.5 leading-none">
                    {pendingCount}
                  </span>
                )}
              </AdminTab>
              <AdminTab value="payments">Payments</AdminTab>
              <AdminTab value="analytics">Analytics</AdminTab>
              <AdminTab value="audit">Audit Log</AdminTab>
              <AdminTab value="commission">Commission</AdminTab>
              <AdminTab value="enquiries">
                Enquiries
                {enquiries.filter(e => e.status === 'new').length > 0 && (
                  <span className="ml-1.5 bg-blue-500 text-white text-[10px] font-bold rounded-full px-1.5 py-0.5 leading-none">
                    {enquiries.filter(e => e.status === 'new').length}
                  </span>
                )}
              </AdminTab>
              <AdminTab value="packages">Package Manager</AdminTab>
              <AdminTab value="pricing">Pricing Manager</AdminTab>
              <AdminTab value="settings">Settings</AdminTab>
              <AdminTab value="website">
                <Globe className="h-3.5 w-3.5 mr-1 inline-block" />
                Website
              </AdminTab>
            </TabsList>
          </div>

          {/* Tab Contents */}
          <TabsContent value="operators">
            <div key={`operators-${activeTab}`} className="animate-fade-slide-in">
              <OperatorsTab
                operators={operators}
                total={operatorTotal}
                loading={operatorsLoading}
                error={operatorsError}
                actionLoading={actionLoading}
                editingCommission={editingCommission}
                commissionValue={commissionValue}
                statusFilter={statusFilter}
                searchQuery={searchQuery}
                onRefresh={fetchOperators}
                onStatusFilterChange={(f) => { setStatusFilter(f); }}
                onSearchChange={(q) => { setSearchQuery(q); }}
                onApprove={handleApprove}
                onRejectRequest={(id) => setReasonModal({ id, type: 'reject' })}
                onSuspendRequest={(id) => setReasonModal({ id, type: 'suspend' })}
                onUnsuspend={handleUnsuspend}
                onBlock={handleBlock}
                onUnblock={handleUnblock}
                onPasswordReset={handlePasswordReset}
                onDelete={handleDelete}
                onCommissionEdit={(id, rate) => { setEditingCommission(id); setCommissionValue(String(rate)); }}
                onCommissionChange={setCommissionValue}
                onCommissionSave={handleCommissionSave}
                onCommissionCancel={() => setEditingCommission(null)}
                onRowClick={(id) => setDetailOperatorId(id)}
              />
            </div>
          </TabsContent>

          <TabsContent value="payments">
            <div key={`payments-${activeTab}`} className="animate-fade-slide-in">
              <PaymentsTab operators={operators} />
            </div>
          </TabsContent>

          <TabsContent value="analytics">
            <div key={`analytics-${activeTab}`} className="animate-fade-slide-in">
              <AnalyticsTab />
            </div>
          </TabsContent>

          <TabsContent value="audit">
            <div key={`audit-${activeTab}`} className="animate-fade-slide-in">
              <AuditLogTab logs={auditLogs} loading={auditLoading} />
            </div>
          </TabsContent>

          <TabsContent value="commission">
            <div key={`commission-${activeTab}`} className="animate-fade-slide-in">
              <CommissionTab
                operators={operators}
                loading={operatorsLoading}
                editingId={editingCommission}
                editValue={commissionValue}
                actionLoading={actionLoading}
                onStartEdit={(id, rate) => { setEditingCommission(id); setCommissionValue(String(rate)); }}
                onEditChange={setCommissionValue}
                onSave={handleCommissionSave}
                onCancelEdit={() => setEditingCommission(null)}
              />
            </div>
          </TabsContent>

          <TabsContent value="enquiries">
            <div key={`enquiries-${activeTab}`} className="animate-fade-slide-in">
              <EnquiryTab initialEnquiries={enquiries} onRefresh={fetchEnquiries} />
            </div>
          </TabsContent>

          <TabsContent value="packages">
            <div key={`packages-${activeTab}`} className="animate-fade-slide-in">
              <PackageManagerTab />
            </div>
          </TabsContent>

          <TabsContent value="pricing">
            <div key={`pricing-${activeTab}`} className="animate-fade-slide-in">
              <PricingManagerTab />
            </div>
          </TabsContent>

          <TabsContent value="settings">
            <div key={`settings-${activeTab}`} className="animate-fade-slide-in">
              <SettingsTab />
            </div>
          </TabsContent>

          <TabsContent value="website">
            <div key={`website-${activeTab}`} className="animate-fade-slide-in">
              <WebsiteManagerTab />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
