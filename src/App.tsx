import React, { useState, useEffect } from 'react';
import { Property, Tenant, Contract, MeterReading, Reminder, UtilityRates, User, Owner, ManagementContract, ContractTemplate } from './types';
import { v4 as uuidv4 } from 'uuid';
import * as store from './store';
import {
  Building2, FileText, Gauge, Bell, Plus, Edit2, Trash2,
  CheckCircle, XCircle, Home, TrendingUp, AlertTriangle,
  Calendar, Phone, ChevronRight, Save, X, Droplets, Zap, Flame,
  LogOut, User as UserIcon, Shield, Eye, EyeOff, Lock,
  CreditCard, FileCheck, Briefcase, Key, Menu, PenTool, Users, Camera, Eye as ViewIcon
} from 'lucide-react';
import { format, differenceInDays, isAfter } from 'date-fns';
import { ru } from 'date-fns/locale';
import SignaturePad from './SignaturePad';
import PassportOCR from './PassportOCR';
import ContractView from './ContractView';
import { useIsMobile } from './hooks';

// ============ LOGIN ============
function LoginPage({ onLogin }: { onLogin: (user: User) => void }) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const users = store.getUsers();
    const user = users.find(u => u.login === login && u.password === password);
    if (user) { store.setCurrentUser(user); onLogin(user); }
    else { setError('Неверный логин или пароль'); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-800 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold">Управление недвижимостью</h1>
          <p className="text-slate-500 mt-1">Войдите в систему</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Логин</label>
            <input type="text" value={login} onChange={e => { setLogin(e.target.value); setError(''); }}
              className="w-full border rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Логин" autoFocus />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Пароль</label>
            <div className="relative">
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => { setPassword(e.target.value); setError(''); }}
                className="w-full border rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Пароль" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>
          {error && <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg">{error}</div>}
          <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700">Войти</button>
        </form>
        <div className="mt-4 p-3 bg-slate-50 rounded-lg text-xs text-slate-600">
          <p className="font-medium mb-1">Демо: admin / admin</p>
        </div>
      </div>
    </div>
  );
}

// ============ CONTRACTS TAB (Admin) ============
function ContractsTab({ properties, tenants, contracts, setContracts, setTenants, owners, users, setUsers, setReminders, reminders,
  onSign, onView, onOCR }: {
  properties: Property[]; tenants: Tenant[]; contracts: Contract[];
  setContracts: (c: Contract[]) => void; setTenants: (t: Tenant[]) => void;
  owners: Owner[]; users: User[]; setUsers: (u: User[]) => void;
  setReminders: (r: Reminder[]) => void; reminders: Reminder[];
  onSign: (c: Contract, role: 'tenant' | 'owner') => void;
  onView: (c: Contract) => void;
  onOCR: (contractId: string, role: 'tenant' | 'owner') => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingContract, setEditingContract] = useState<Contract | null>(null);
  const [form, setForm] = useState<Partial<Contract>>({
    propertyId: '', ownerId: '', tenantId: '', startDate: '', endDate: '',
    rentAmount: 0, deposit: 0, notes: '', contractTerms: [],
    tenantPassport: { fullName: '', series: '', number: '', issuedBy: '', issueDate: '', registrationAddress: '' },
    ownerPassport: { fullName: '', series: '', number: '', issuedBy: '', issueDate: '', registrationAddress: '' },
  });
  const [newTenantName, setNewTenantName] = useState('');
  const [newTenantPhone, setNewTenantPhone] = useState('');
  const [newTenantLogin, setNewTenantLogin] = useState('');
  const [newTenantPassword, setNewTenantPassword] = useState('');
  const [editingTerms, setEditingTerms] = useState(false);

  const templates = store.getContractTemplates();

  const applyTemplate = (templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setForm({ ...form, contractTerms: [...template.clauses, ...template.specialConditions] });
    }
  };

  const handleSubmit = () => {
    if (!form.propertyId || !form.ownerId || !form.startDate || !form.endDate || !form.rentAmount) return;

    let tenantId = form.tenantId;

    // Создать нового арендатора
    if (!tenantId && newTenantName) {
      const newTenant: Tenant = { id: uuidv4(), name: newTenantName, phone: newTenantPhone, email: '' };
      let userId: string | undefined;
      if (newTenantLogin && newTenantPassword) {
        userId = uuidv4();
        const newUser: User = { id: userId, login: newTenantLogin, password: newTenantPassword, role: 'tenant', tenantId: newTenant.id, name: newTenantName, createdAt: new Date().toISOString() };
        setUsers([...users, newUser]);
      }
      setTenants([...tenants, newTenant]);
      tenantId = newTenant.id;
    }

    if (!tenantId) return;

    const owner = owners.find(o => o.id === form.ownerId);

    if (editingContract) {
      setContracts(contracts.map(c => c.id === editingContract.id ? { ...c, ...form, tenantId, status: c.status } as Contract : c));
    } else {
      const newContract: Contract = {
        id: uuidv4(), propertyId: form.propertyId!, ownerId: form.ownerId!, tenantId,
        startDate: form.startDate!, endDate: form.endDate!, rentAmount: form.rentAmount!,
        deposit: form.deposit || 0, status: 'draft', notes: form.notes || '',
        contractTerms: form.contractTerms || [],
        tenantPassport: form.tenantPassport,
        ownerPassport: owner ? { fullName: owner.fullName, series: owner.passportSeries || '', number: owner.passportNumber || '', issuedBy: owner.passportIssuedBy || '', issueDate: owner.passportDate || '', registrationAddress: owner.registrationAddress || '' } : undefined,
        createdAt: new Date().toISOString(),
      };
      setContracts([...contracts, newContract]);

      // Уведомления о необходимости подписать
      const notify: Reminder = {
        id: uuidv4(), type: 'sign_contract', propertyId: newContract.propertyId, contractId: newContract.id,
        title: 'Необходимо подписать договор',
        description: `Договор по объекту "${properties.find(p => p.id === newContract.propertyId)?.name}" ожидает подписи`,
        dueDate: new Date().toISOString().split('T')[0], isCompleted: false, createdAt: new Date().toISOString(),
      };
      setReminders([...reminders, notify, { ...notify, id: uuidv4(), description: 'Подпишите договор аренды (собственник)' }]);
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ propertyId: '', ownerId: '', tenantId: '', startDate: '', endDate: '', rentAmount: 0, deposit: 0, notes: '', contractTerms: [],
      tenantPassport: { fullName: '', series: '', number: '', issuedBy: '', issueDate: '', registrationAddress: '' },
      ownerPassport: { fullName: '', series: '', number: '', issuedBy: '', issueDate: '', registrationAddress: '' } });
    setShowForm(false); setEditingContract(null); setEditingTerms(false);
    setNewTenantName(''); setNewTenantPhone(''); setNewTenantLogin(''); setNewTenantPassword('');
  };

  const handleEdit = (c: Contract) => { setForm(c); setEditingContract(c); setShowForm(true); };

  const handleTerminate = (id: string) => {
    if (confirm('Расторгнуть договор?')) setContracts(contracts.map(c => c.id === id ? { ...c, status: 'terminated' as const } : c));
  };

  const getProperty = (id: string) => properties.find(p => p.id === id);
  const getTenant = (id: string) => tenants.find(t => t.id === id);
  const getOwner = (id: string) => owners.find(o => o.id === id);

  const statusLabels: Record<string, string> = { draft: 'Черновик', pending_signatures: 'Ожидает подписания', signed: 'Подписан', terminated: 'Расторгнут' };
  const statusColors: Record<string, string> = { draft: 'bg-slate-100 text-slate-700', pending_signatures: 'bg-yellow-100 text-yellow-700', signed: 'bg-green-100 text-green-700', terminated: 'bg-red-100 text-red-700' };

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl md:text-2xl font-bold">Договоры аренды</h2>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700">
          <Plus className="w-4 h-4" /> Новый договор
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow p-4 md:p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{editingContract ? 'Редактировать договор' : 'Новый договор аренды'}</h3>
          
          <div className="space-y-4">
            {/* Выбор объекта и собственника */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Объект *</label>
                <select value={form.propertyId || ''} onChange={e => setForm({ ...form, propertyId: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2.5 outline-none">
                  <option value="">Выберите объект</option>
                  {properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Собственник *</label>
                <select value={form.ownerId || ''} onChange={e => {
                  const owner = owners.find(o => o.id === e.target.value);
                  setForm({ ...form, ownerId: e.target.value, ownerPassport: owner ? { fullName: owner.fullName, series: owner.passportSeries || '', number: owner.passportNumber || '', issuedBy: owner.passportIssuedBy || '', issueDate: owner.passportDate || '', registrationAddress: owner.registrationAddress || '' } : form.ownerPassport });
                }} className="w-full border rounded-lg px-3 py-2.5 outline-none">
                  <option value="">Выберите собственника</option>
                  {owners.map(o => <option key={o.id} value={o.id}>{o.fullName}</option>)}
                </select>
              </div>
            </div>

            {/* Арендатор */}
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">Арендатор</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Существующий арендатор</label>
                  <select value={form.tenantId || ''} onChange={e => setForm({ ...form, tenantId: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2.5 outline-none">
                    <option value="">— Новый арендатор —</option>
                    {tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                {!form.tenantId && (
                  <>
                    <div>
                      <label className="block text-sm font-medium mb-1">ФИО арендатора *</label>
                      <input type="text" value={newTenantName} onChange={e => setNewTenantName(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2.5 outline-none" placeholder="Иванов Иван Иванович" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Телефон</label>
                      <input type="text" value={newTenantPhone} onChange={e => setNewTenantPhone(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2.5 outline-none" placeholder="+7 (999) 123-45-67" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Логин для ЛК</label>
                      <input type="text" value={newTenantLogin} onChange={e => setNewTenantLogin(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2.5 outline-none" placeholder="Логин" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Пароль для ЛК</label>
                      <input type="text" value={newTenantPassword} onChange={e => setNewTenantPassword(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2.5 outline-none" placeholder="Пароль" />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Паспортные данные */}
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">Паспортные данные арендатора</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium mb-1">ФИО</label>
                  <input type="text" value={form.tenantPassport?.fullName || ''} onChange={e => setForm({ ...form, tenantPassport: { ...form.tenantPassport!, fullName: e.target.value } })}
                    className="w-full border rounded-lg px-3 py-2 text-sm outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Серия</label>
                  <input type="text" value={form.tenantPassport?.series || ''} onChange={e => setForm({ ...form, tenantPassport: { ...form.tenantPassport!, series: e.target.value } })}
                    className="w-full border rounded-lg px-3 py-2 text-sm outline-none" maxLength={4} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Номер</label>
                  <input type="text" value={form.tenantPassport?.number || ''} onChange={e => setForm({ ...form, tenantPassport: { ...form.tenantPassport!, number: e.target.value } })}
                    className="w-full border rounded-lg px-3 py-2 text-sm outline-none" maxLength={6} />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium mb-1">Кем выдан</label>
                  <input type="text" value={form.tenantPassport?.issuedBy || ''} onChange={e => setForm({ ...form, tenantPassport: { ...form.tenantPassport!, issuedBy: e.target.value } })}
                    className="w-full border rounded-lg px-3 py-2 text-sm outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Дата выдачи</label>
                  <input type="date" value={form.tenantPassport?.issueDate || ''} onChange={e => setForm({ ...form, tenantPassport: { ...form.tenantPassport!, issueDate: e.target.value } })}
                    className="w-full border rounded-lg px-3 py-2 text-sm outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Адрес регистрации</label>
                  <input type="text" value={form.tenantPassport?.registrationAddress || ''} onChange={e => setForm({ ...form, tenantPassport: { ...form.tenantPassport!, registrationAddress: e.target.value } })}
                    className="w-full border rounded-lg px-3 py-2 text-sm outline-none" />
                </div>
              </div>
              {editingContract && (
                <button onClick={() => onOCR(editingContract.id, 'tenant')}
                  className="mt-2 flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700">
                  <Camera className="w-4 h-4" /> Распознать из фото
                </button>
              )}
            </div>

            {/* Условия */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
              <div>
                <label className="block text-sm font-medium mb-1">Дата начала *</label>
                <input type="date" value={form.startDate || ''} onChange={e => setForm({ ...form, startDate: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2.5 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Дата окончания *</label>
                <input type="date" value={form.endDate || ''} onChange={e => setForm({ ...form, endDate: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2.5 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Аренда (₽/мес) *</label>
                <input type="number" value={form.rentAmount || ''} onChange={e => setForm({ ...form, rentAmount: Number(e.target.value) })}
                  className="w-full border rounded-lg px-3 py-2.5 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Залог (₽)</label>
                <input type="number" value={form.deposit || ''} onChange={e => setForm({ ...form, deposit: Number(e.target.value) })}
                  className="w-full border rounded-lg px-3 py-2.5 outline-none" />
              </div>
            </div>

            {/* Шаблон и условия */}
            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">Условия договора</h4>
                <div className="flex gap-2">
                  <select onChange={e => applyTemplate(e.target.value)} className="text-sm border rounded-lg px-2 py-1 outline-none" defaultValue="">
                    <option value="" disabled>Применить шаблон...</option>
                    {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                  <button onClick={() => setEditingTerms(!editingTerms)} className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
                    <Edit2 className="w-3 h-3" /> {editingTerms ? 'Готово' : 'Редактировать'}
                  </button>
                </div>
              </div>
              {editingTerms ? (
                <textarea value={(form.contractTerms || []).join('\n')} onChange={e => setForm({ ...form, contractTerms: e.target.value.split('\n').filter(s => s.trim()) })}
                  className="w-full border rounded-lg px-3 py-2 outline-none h-40 text-sm" placeholder="Каждый пункт с новой строки" />
              ) : (
                <div className="bg-slate-50 rounded-lg p-3 max-h-40 overflow-y-auto">
                  {(form.contractTerms || []).length === 0 ? (
                    <p className="text-sm text-slate-400">Условия не добавлены. Примените шаблон или добавьте вручную.</p>
                  ) : (
                    <ol className="list-decimal list-inside space-y-1 text-sm">
                      {(form.contractTerms || []).map((t, i) => <li key={i}>{t}</li>)}
                    </ol>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col-reverse md:flex-row gap-2 mt-4">
            <button onClick={resetForm} className="flex items-center justify-center gap-2 bg-slate-200 px-4 py-2.5 rounded-lg hover:bg-slate-300">
              <X className="w-4 h-4" /> Отмена
            </button>
            <button onClick={handleSubmit} className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700">
              <Save className="w-4 h-4" /> {editingContract ? 'Сохранить' : 'Создать договор'}
            </button>
          </div>
        </div>
      )}

      {/* Список договоров */}
      <div className="space-y-3">
        {contracts.map(contract => {
          const property = getProperty(contract.propertyId);
          const tenant = getTenant(contract.tenantId);
          const owner = getOwner(contract.ownerId);
          return (
            <div key={contract.id} className="bg-white rounded-xl shadow p-4 md:p-5">
              <div className="flex flex-col md:flex-row md:items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <h3 className="font-semibold truncate">{property?.name || 'Объект'}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[contract.status]}`}>{statusLabels[contract.status]}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm text-slate-600">
                    <div><span className="text-slate-400">Собственник:</span> {owner?.fullName || '—'}</div>
                    <div><span className="text-slate-400">Арендатор:</span> {tenant?.name || '—'}</div>
                    <div><span className="text-slate-400">Платеж:</span> <span className="font-semibold">{contract.rentAmount.toLocaleString()} ₽/мес</span></div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs">
                    {contract.tenantSignature && <span className="text-green-600 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Арендатор подписал</span>}
                    {contract.ownerSignature && <span className="text-green-600 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Собственник подписал</span>}
                    {!contract.tenantSignature && contract.status !== 'draft' && <span className="text-yellow-600">Ожидает подпись арендатора</span>}
                    {!contract.ownerSignature && contract.status !== 'draft' && <span className="text-yellow-600">Ожидает подпись собственника</span>}
                  </div>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => onView(contract)} className="p-2 text-slate-400 hover:text-blue-600" title="Просмотр"><ViewIcon className="w-4 h-4" /></button>
                  {contract.status === 'draft' && <button onClick={() => handleEdit(contract)} className="p-2 text-slate-400 hover:text-blue-600" title="Редактировать"><Edit2 className="w-4 h-4" /></button>}
                  {contract.status === 'draft' && (
                    <button onClick={() => { setContracts(contracts.map(c => c.id === contract.id ? { ...c, status: 'pending_signatures' as const } : c)); }}
                      className="p-2 text-yellow-600 hover:bg-yellow-50" title="Отправить на подписание"><PenTool className="w-4 h-4" /></button>
                  )}
                  {(contract.status === 'pending_signatures' || contract.status === 'signed') && (
                    <button onClick={() => onSign(contract, 'owner')} className="p-2 text-blue-600 hover:bg-blue-50" title="Подписать (собственник)"><PenTool className="w-4 h-4" /></button>
                  )}
                  {(contract.status === 'pending_signatures' || contract.status === 'signed') && (
                    <button onClick={() => onSign(contract, 'tenant')} className="p-2 text-emerald-600 hover:bg-emerald-50" title="Подписать (арендатор)"><PenTool className="w-4 h-4 rotate-180" /></button>
                  )}
                  {contract.status !== 'terminated' && <button onClick={() => handleTerminate(contract.id)} className="p-2 text-slate-400 hover:text-red-600" title="Расторгнуть"><XCircle className="w-4 h-4" /></button>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {contracts.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет договоров</p>
        </div>
      )}
    </div>
  );
}

// ============ TENANT CONTRACT TAB ============
function TenantContractTab({ currentUser, tenants, contracts, properties, owners, onSign, onView }: {
  currentUser: User; tenants: Tenant[]; contracts: Contract[]; properties: Property[]; owners: Owner[];
  onSign: (c: Contract, role: 'tenant' | 'owner') => void;
  onView: (c: Contract) => void;
}) {
  const contract = contracts.find(c => c.tenantId === currentUser.tenantId && (c.status === 'signed' || c.status === 'pending_signatures'));
  const property = contract ? properties.find(p => p.id === contract.propertyId) : null;
  const owner = contract ? owners.find(o => o.id === contract.ownerId) : null;

  if (!contract) return <div className="text-center py-12 text-slate-500"><FileText className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет активного договора</p></div>;

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-6">Мой договор аренды</h2>
      <div className="bg-white rounded-xl shadow p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold">{property?.name}</h3>
            <p className="text-sm text-slate-500">{property?.address}</p>
          </div>
          <span className={`text-xs px-3 py-1 rounded-full self-start ${contract.status === 'signed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
            {contract.status === 'signed' ? 'Подписан' : 'Ожидает подписания'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
          <div><p className="text-slate-400">Собственник</p><p className="font-medium">{owner?.fullName}</p></div>
          <div><p className="text-slate-400">Период</p><p>{format(new Date(contract.startDate), 'd MMM yyyy', { locale: ru })} — {format(new Date(contract.endDate), 'd MMM yyyy', { locale: ru })}</p></div>
          <div><p className="text-slate-400">Арендная плата</p><p className="text-xl font-bold text-blue-600">{contract.rentAmount.toLocaleString()} ₽<span className="text-sm text-slate-400">/мес</span></p></div>
          <div><p className="text-slate-400">Залог</p><p className="font-medium">{contract.deposit.toLocaleString()} ₽</p></div>
        </div>

        {/* Подписи */}
        <div className="border-t pt-4 mt-4">
          <h4 className="font-medium mb-3">Статус подписания</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`p-3 rounded-lg ${contract.ownerSignature ? 'bg-green-50' : 'bg-yellow-50'}`}>
              <p className="text-sm font-medium">{contract.ownerSignature ? '✅ Собственник подписал' : '⏳ Ожидает подпись собственника'}</p>
              {contract.ownerSignature && contract.ownerSignedAt && <p className="text-xs text-slate-500 mt-1">{format(new Date(contract.ownerSignedAt), 'd MMM yyyy HH:mm', { locale: ru })}</p>}
            </div>
            <div className={`p-3 rounded-lg ${contract.tenantSignature ? 'bg-green-50' : 'bg-yellow-50'}`}>
              <p className="text-sm font-medium">{contract.tenantSignature ? '✅ Вы подписали' : '⏳ Ожидает ваша подпись'}</p>
              {contract.tenantSignature && contract.tenantSignedAt && <p className="text-xs text-slate-500 mt-1">{format(new Date(contract.tenantSignedAt), 'd MMM yyyy HH:mm', { locale: ru })}</p>}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            <button onClick={() => onView(contract)} className="flex items-center gap-2 bg-slate-100 px-4 py-2.5 rounded-lg hover:bg-slate-200 text-sm">
              <ViewIcon className="w-4 h-4" /> Просмотр договора
            </button>
            {!contract.tenantSignature && (contract.status === 'pending_signatures' || contract.status === 'signed') && (
              <button onClick={() => onSign(contract, 'tenant')} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-lg hover:bg-emerald-700 text-sm">
                <PenTool className="w-4 h-4" /> Подписать
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ OWNER CONTRACTS TAB ============
function OwnerContractsTab({ currentUser, contracts, properties, owners, tenants, onSign, onView }: {
  currentUser: User; contracts: Contract[]; properties: Property[]; owners: Owner[]; tenants: Tenant[];
  onSign: (c: Contract, role: 'tenant' | 'owner') => void;
  onView: (c: Contract) => void;
}) {
  const myContracts = contracts.filter(c => c.ownerId === currentUser.ownerId);

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-6">Договоры аренды</h2>
      {myContracts.length === 0 ? (
        <div className="text-center py-12 text-slate-500"><FileText className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет договоров</p></div>
      ) : (
        <div className="space-y-3">
          {myContracts.map(contract => {
            const property = properties.find(p => p.id === contract.propertyId);
            const tenant = tenants.find(t => t.id === contract.tenantId);
            return (
              <div key={contract.id} className="bg-white rounded-xl shadow p-4 md:p-5">
                <div className="flex flex-col md:flex-row md:items-center gap-3">
                  <div className="flex-1">
                    <h3 className="font-semibold">{property?.name}</h3>
                    <p className="text-sm text-slate-500">Арендатор: {tenant?.name} • {contract.rentAmount.toLocaleString()} ₽/мес</p>
                    <div className="flex flex-wrap gap-2 mt-2 text-xs">
                      <span className={`px-2 py-0.5 rounded-full ${contract.status === 'signed' ? 'bg-green-100 text-green-700' : contract.status === 'pending_signatures' ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-600'}`}>
                        {contract.status === 'signed' ? 'Подписан' : contract.status === 'pending_signatures' ? 'Ожидает подписания' : contract.status}
                      </span>
                      {contract.ownerSignature && <span className="text-green-600">✅ Вы подписали</span>}
                      {!contract.ownerSignature && <span className="text-yellow-600">⏳ Ожидает ваша подпись</span>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => onView(contract)} className="flex items-center gap-1 bg-slate-100 px-3 py-2 rounded-lg text-sm hover:bg-slate-200">
                      <ViewIcon className="w-4 h-4" /> Просмотр
                    </button>
                    {!contract.ownerSignature && (contract.status === 'pending_signatures' || contract.status === 'signed') && (
                      <button onClick={() => onSign(contract, 'owner')} className="flex items-center gap-1 bg-amber-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-amber-700">
                        <PenTool className="w-4 h-4" /> Подписать
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============ SIMPLE TABS ============
function PropertiesTab({ properties, setProperties }: { properties: Property[]; setProperties: (p: Property[]) => void; }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<Property>>({ name: '', address: '', type: 'apartment', area: 0, rooms: 1 });

  const handleSubmit = () => {
    if (!form.name || !form.address) return;
    setProperties([...properties, { id: uuidv4(), name: form.name!, address: form.address!, type: form.type as Property['type'], area: form.area || 0, rooms: form.rooms || 1, notes: '', createdAt: new Date().toISOString() }]);
    setForm({ name: '', address: '', type: 'apartment', area: 0, rooms: 1 });
    setShowForm(false);
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl md:text-2xl font-bold">Объекты недвижимости</h2>
        <button onClick={() => setShowForm(true)} className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700">
          <Plus className="w-4 h-4" /> Добавить объект
        </button>
      </div>
      {showForm && (
        <div className="bg-white rounded-xl shadow p-4 md:p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Новый объект</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="md:col-span-2"><label className="block text-sm font-medium mb-1">Название *</label><input type="text" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div className="md:col-span-2"><label className="block text-sm font-medium mb-1">Адрес *</label><input type="text" value={form.address || ''} onChange={e => setForm({ ...form, address: e.target.value })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
            <div><label className="block text-sm font-medium mb-1">Тип</label><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value as Property['type'] })} className="w-full border rounded-lg px-3 py-2.5 outline-none"><option value="apartment">Квартира</option><option value="house">Дом</option><option value="commercial">Коммерция</option><option value="room">Комната</option></select></div>
            <div><label className="block text-sm font-medium mb-1">Площадь (м²)</label><input type="number" value={form.area || ''} onChange={e => setForm({ ...form, area: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2.5 outline-none" /></div>
          </div>
          <div className="flex gap-2 mt-4"><button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700">Сохранить</button><button onClick={() => setShowForm(false)} className="bg-slate-200 px-4 py-2.5 rounded-lg hover:bg-slate-300">Отмена</button></div>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {properties.map(p => (
          <div key={p.id} className="bg-white rounded-xl shadow p-5">
            <h3 className="font-semibold">{p.name}</h3>
            <p className="text-sm text-slate-500">{p.address}</p>
            <p className="text-sm text-slate-400 mt-2">{p.area} м² • {p.rooms} комн.</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function RemindersTab({ reminders, setReminders, currentUser }: { reminders: Reminder[]; setReminders: (r: Reminder[]) => void; currentUser: User; }) {
  const myReminders = reminders.filter(r => !r.isCompleted).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  const toggleComplete = (id: string) => setReminders(reminders.map(r => r.id === id ? { ...r, isCompleted: !r.isCompleted } : r));

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-6">Уведомления</h2>
      <div className="space-y-3">
        {myReminders.map(r => (
          <div key={r.id} className={`bg-white rounded-xl shadow p-4 flex items-center gap-3 ${r.type === 'sign_contract' ? 'border-l-4 border-blue-500' : ''}`}>
            <button onClick={() => toggleComplete(r.id)} className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${r.isCompleted ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300'}`}>
              {r.isCompleted && <CheckCircle className="w-4 h-4" />}
            </button>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm">{r.title}</p>
              <p className="text-xs text-slate-500">{r.description}</p>
            </div>
            <span className="text-xs text-slate-400 flex-shrink-0">{format(new Date(r.dueDate), 'd MMM', { locale: ru })}</span>
          </div>
        ))}
      </div>
      {myReminders.length === 0 && <div className="text-center py-12 text-slate-500"><Bell className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Нет уведомлений</p></div>}
    </div>
  );
}

// ============ MAIN APP ============
export default function App() {
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [properties, setPropertiesState] = useState<Property[]>([]);
  const [tenants, setTenantsState] = useState<Tenant[]>([]);
  const [contracts, setContractsState] = useState<Contract[]>([]);
  const [meterReadings, setMeterReadingsState] = useState<MeterReading[]>([]);
  const [reminders, setRemindersState] = useState<Reminder[]>([]);
  const [utilityRates, setUtilityRatesState] = useState<UtilityRates>({ water_cold: 45.50, water_hot: 220.00, electricity: 7.50, gas: 7.80 });
  const [users, setUsersState] = useState<User[]>([]);
  const [owners, setOwnersState] = useState<Owner[]>([]);
  const [managementContracts, setManagementContractsState] = useState<ManagementContract[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingContract, setSigningContract] = useState<{ contract: Contract; role: 'tenant' | 'owner' } | null>(null);
  const [viewingContract, setViewingContract] = useState<Contract | null>(null);
  const [ocrForContract, setOcrForContract] = useState<{ contractId: string; role: 'tenant' | 'owner' } | null>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    setPropertiesState(store.getProperties());
    setTenantsState(store.getTenants());
    setContractsState(store.getContracts());
    setMeterReadingsState(store.getMeterReadings());
    setRemindersState(store.getReminders());
    setUtilityRatesState(store.getUtilityRates());
    setUsersState(store.getUsers());
    setOwnersState(store.getOwners());
    setManagementContractsState(store.getManagementContracts());
    setCurrentUserState(store.getCurrentUser());
  }, []);

  const setProperties = (p: Property[]) => { setPropertiesState(p); store.saveProperties(p); };
  const setTenants = (t: Tenant[]) => { setTenantsState(t); store.saveTenants(t); };
  const setContracts = (c: Contract[]) => { setContractsState(c); store.saveContracts(c); };
  const setMeterReadings = (r: MeterReading[]) => { setMeterReadingsState(r); store.saveMeterReadings(r); };
  const setReminders = (r: Reminder[]) => { setRemindersState(r); store.saveReminders(r); };
  const setUtilityRates = (r: UtilityRates) => { setUtilityRatesState(r); store.saveUtilityRates(r); };
  const setUsers = (u: User[]) => { setUsersState(u); store.saveUsers(u); };
  const setOwners = (o: Owner[]) => { setOwnersState(o); store.saveOwners(o); };
  const setManagementContracts = (c: ManagementContract[]) => { setManagementContractsState(c); store.saveManagementContracts(c); };

  const handleLogin = (user: User) => {
    setCurrentUserState(user);
    store.setCurrentUser(user);
    if (user.role === 'admin') setActiveTab('contracts');
    else if (user.role === 'owner') setActiveTab('owner-contracts');
    else setActiveTab('tenant-contract');
  };

  const handleLogout = () => { setCurrentUserState(null); store.setCurrentUser(null); };

  const handleSign = (contract: Contract, role: 'tenant' | 'owner') => {
    setSigningContract({ contract, role });
  };

  const handleSignatureSave = (signature: string) => {
    if (!signingContract) return;
    const { contract, role } = signingContract;
    const updated = { ...contract };
    if (role === 'tenant') {
      updated.tenantSignature = signature;
      updated.tenantSignedAt = new Date().toISOString();
    } else {
      updated.ownerSignature = signature;
      updated.ownerSignedAt = new Date().toISOString();
    }
    if (updated.tenantSignature && updated.ownerSignature) {
      updated.status = 'signed';
      updated.signedAt = new Date().toISOString();
      // Уведомление обеим сторонам
      const notif: Reminder = {
        id: uuidv4(), type: 'sign_contract', propertyId: contract.propertyId, contractId: contract.id,
        title: 'Договор подписан!', description: `Договор по объекту "${properties.find(p => p.id === contract.propertyId)?.name}" подписан обеими сторонами`,
        dueDate: new Date().toISOString().split('T')[0], isCompleted: false, createdAt: new Date().toISOString(),
      };
      setReminders([...reminders, notif]);
    } else {
      // Уведомление второй стороне
      const otherRole = role === 'tenant' ? 'owner' : 'tenant';
      const notif: Reminder = {
        id: uuidv4(), type: 'sign_contract', propertyId: contract.propertyId, contractId: contract.id,
        title: `${role === 'tenant' ? 'Арендатор' : 'Собственник'} подписал договор`,
        description: `Ожидается подпись ${otherRole === 'tenant' ? 'арендатора' : 'собственника'}`,
        dueDate: new Date().toISOString().split('T')[0], isCompleted: false, createdAt: new Date().toISOString(),
      };
      if (updated.status === 'draft') updated.status = 'pending_signatures';
      setReminders([...reminders, notif]);
    }
    setContracts(contracts.map(c => c.id === contract.id ? updated : c));
    setSigningContract(null);
  };

  const handleOCRSave = (data: any) => {
    if (!ocrForContract) return;
    const contract = contracts.find(c => c.id === ocrForContract.contractId);
    if (contract) {
      const updated = { ...contract };
      if (ocrForContract.role === 'tenant') updated.tenantPassport = data;
      else updated.ownerPassport = data;
      setContracts(contracts.map(c => c.id === ocrForContract.contractId ? updated : c));
    }
    setOcrForContract(null);
  };

  if (!currentUser) return <LoginPage onLogin={handleLogin} />;

  const adminMenu = [
    { id: 'properties', label: 'Объекты', icon: Building2 },
    { id: 'contracts', label: 'Договоры', icon: FileText },
    { id: 'reminders', label: 'Уведомления', icon: Bell },
  ];

  const tenantMenu = [
    { id: 'tenant-contract', label: 'Мой договор', icon: FileText },
    { id: 'tenant-reminders', label: 'Уведомления', icon: Bell },
  ];

  const ownerMenu = [
    { id: 'owner-contracts', label: 'Договоры', icon: FileText },
    { id: 'owner-reminders', label: 'Уведомления', icon: Bell },
  ];

  const menu = currentUser.role === 'admin' ? adminMenu : currentUser.role === 'owner' ? ownerMenu : tenantMenu;
  const sidebarColor = currentUser.role === 'admin' ? 'bg-slate-800' : currentUser.role === 'owner' ? 'bg-amber-800' : 'bg-emerald-800';
  const headerColor = currentUser.role === 'admin' ? 'bg-slate-800' : currentUser.role === 'owner' ? 'bg-amber-800' : 'bg-emerald-800';
  const activeColor = currentUser.role === 'admin' ? 'bg-blue-600' : currentUser.role === 'owner' ? 'bg-amber-600' : 'bg-emerald-600';
  const roleLabel = currentUser.role === 'admin' ? 'Администратор' : currentUser.role === 'owner' ? 'Собственник' : 'Арендатор';

  const SidebarContent = () => (
    <>
      <div className="flex items-center gap-2 mb-6 px-2">
        <Building2 className="w-7 h-7 text-white/80" />
        <div className="flex-1"><h1 className="text-base font-bold text-white">Недвижимость</h1><p className="text-xs text-white/60">{roleLabel}</p></div>
        {isMobile && <button onClick={() => setSidebarOpen(false)} className="p-2 text-white/60 hover:text-white"><X className="w-5 h-5" /></button>}
      </div>
      <nav className="flex-1">
        {menu.map(item => (
          <button key={item.id} onClick={() => { setActiveTab(item.id); if (isMobile) setSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg mb-1 text-sm transition ${activeTab === item.id ? `${activeColor} text-white` : 'text-white/70 hover:bg-white/10'}`}>
            <item.icon className="w-5 h-5" /><span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="border-t border-white/20 pt-3 mt-3">
        <div className="flex items-center gap-2 px-2 mb-2">
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center"><UserIcon className="w-4 h-4 text-white" /></div>
          <div className="flex-1 min-w-0"><p className="text-sm font-medium text-white truncate">{currentUser.name}</p></div>
        </div>
        <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg text-sm">
          <LogOut className="w-4 h-4" /> Выйти
        </button>
      </div>
    </>
  );

  const renderContent = () => {
    if (currentUser.role === 'admin') {
      switch (activeTab) {
        case 'properties': return <PropertiesTab properties={properties} setProperties={setProperties} />;
        case 'contracts': return <ContractsTab properties={properties} tenants={tenants} contracts={contracts} setContracts={setContracts} setTenants={setTenants} owners={owners} users={users} setUsers={setUsers} setReminders={setReminders} reminders={reminders} onSign={handleSign} onView={setViewingContract} onOCR={(id, role) => setOcrForContract({ contractId: id, role })} />;
        case 'reminders': return <RemindersTab reminders={reminders} setReminders={setReminders} currentUser={currentUser} />;
        default: return null;
      }
    } else if (currentUser.role === 'owner') {
      switch (activeTab) {
        case 'owner-contracts': return <OwnerContractsTab currentUser={currentUser} contracts={contracts} properties={properties} owners={owners} tenants={tenants} onSign={handleSign} onView={setViewingContract} />;
        case 'owner-reminders': return <RemindersTab reminders={reminders} setReminders={setReminders} currentUser={currentUser} />;
        default: return null;
      }
    } else {
      switch (activeTab) {
        case 'tenant-contract': return <TenantContractTab currentUser={currentUser} tenants={tenants} contracts={contracts} properties={properties} owners={owners} onSign={handleSign} onView={setViewingContract} />;
        case 'tenant-reminders': return <RemindersTab reminders={reminders} setReminders={setReminders} currentUser={currentUser} />;
        default: return null;
      }
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar */}
      {isMobile ? (
        <>
          {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setSidebarOpen(false)} />}
          {sidebarOpen && <aside className={`fixed left-0 top-0 bottom-0 w-64 ${sidebarColor} p-4 flex flex-col z-50`}><SidebarContent /></aside>}
        </>
      ) : (
        <aside className={`w-60 ${sidebarColor} min-h-screen p-4 flex flex-col flex-shrink-0`}><SidebarContent /></aside>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {isMobile && (
          <header className={`${headerColor} text-white p-4 flex items-center gap-3 sticky top-0 z-30`}>
            <button onClick={() => setSidebarOpen(true)} className="p-2 hover:bg-white/10 rounded-lg"><Menu className="w-6 h-6" /></button>
            <h1 className="font-semibold text-sm">{menu.find(m => m.id === activeTab)?.label || 'Панель'}</h1>
          </header>
        )}
        <main className="flex-1 p-4 md:p-6 overflow-auto">{renderContent()}</main>
      </div>

      {/* Signature Pad */}
      {signingContract && (
        <SignaturePad
          title={`Подпись: ${signingContract.role === 'tenant' ? 'Арендатор' : 'Собственник'}`}
          subtitle={`Договор: ${properties.find(p => p.id === signingContract.contract.propertyId)?.name || ''}`}
          onSave={handleSignatureSave}
          onCancel={() => setSigningContract(null)}
        />
      )}

      {/* Contract View */}
      {viewingContract && (
        <ContractView
          contract={viewingContract}
          property={properties.find(p => p.id === viewingContract.propertyId)}
          tenant={tenants.find(t => t.id === viewingContract.tenantId)}
          owner={owners.find(o => o.id === viewingContract.ownerId)}
          onClose={() => setViewingContract(null)}
        />
      )}

      {/* Passport OCR */}
      {ocrForContract && (
        <PassportOCR
          onRecognize={handleOCRSave}
          onCancel={() => setOcrForContract(null)}
        />
      )}
    </div>
  );
}
