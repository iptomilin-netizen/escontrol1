import React from 'react';
import { Contract, Property, Tenant, Owner } from './types';
import { X, FileText, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface ContractViewProps {
  contract: Contract;
  property: Property | undefined;
  tenant: Tenant | undefined;
  owner: Owner | undefined;
  onClose: () => void;
}

export default function ContractView({ contract, property, tenant, owner, onClose }: ContractViewProps) {
  const statusLabels: Record<string, string> = {
    draft: 'Черновик', pending_signatures: 'Ожидает подписания', signed: 'Подписан', terminated: 'Расторгнут',
  };
  const statusColors: Record<string, string> = {
    draft: 'bg-slate-100 text-slate-700', pending_signatures: 'bg-yellow-100 text-yellow-700',
    signed: 'bg-green-100 text-green-700', terminated: 'bg-red-100 text-red-700',
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="p-4 border-b flex items-center justify-between flex-shrink-0 bg-slate-50">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6 text-blue-600" />
            <div>
              <h3 className="font-semibold text-lg">Договор аренды</h3>
              <p className="text-sm text-slate-500">№ {contract.id.slice(0, 8).toUpperCase()}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-lg"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-4 md:p-6 overflow-y-auto flex-1">
          <div className="mb-4">
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${statusColors[contract.status]}`}>
              {statusLabels[contract.status]}
            </span>
          </div>

          {/* Стороны */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="border rounded-lg p-4">
              <h4 className="font-semibold text-amber-600 mb-2">СОБСТВЕННИК</h4>
              <div className="space-y-1 text-sm">
                <p><span className="text-slate-500">ФИО:</span> {owner?.fullName || '—'}</p>
                {contract.ownerPassport && (
                  <>
                    <p><span className="text-slate-500">Паспорт:</span> {contract.ownerPassport.series} {contract.ownerPassport.number}</p>
                    <p><span className="text-slate-500">Выдан:</span> {contract.ownerPassport.issuedBy}</p>
                    <p><span className="text-slate-500">Адрес:</span> {contract.ownerPassport.registrationAddress}</p>
                  </>
                )}
                <p><span className="text-slate-500">Телефон:</span> {owner?.phone || '—'}</p>
                {contract.ownerPdnConsent && <p className="text-xs text-green-600">✓ Согласие на ПДн</p>}
              </div>
            </div>
            <div className="border rounded-lg p-4">
              <h4 className="font-semibold text-emerald-600 mb-2">АРЕНДАТОР</h4>
              <div className="space-y-1 text-sm">
                <p><span className="text-slate-500">ФИО:</span> {tenant?.name || '—'}</p>
                {contract.tenantPassport && (
                  <>
                    <p><span className="text-slate-500">Паспорт:</span> {contract.tenantPassport.series} {contract.tenantPassport.number}</p>
                    <p><span className="text-slate-500">Выдан:</span> {contract.tenantPassport.issuedBy}</p>
                    <p><span className="text-slate-500">Адрес:</span> {contract.tenantPassport.registrationAddress}</p>
                  </>
                )}
                <p><span className="text-slate-500">Телефон:</span> {tenant?.phone || '—'}</p>
                {contract.tenantPdnConsent && <p className="text-xs text-green-600">✓ Согласие на ПДн</p>}
              </div>
            </div>
          </div>

          {/* Объект */}
          {property && (
            <div className="border rounded-lg p-4 mb-4">
              <h4 className="font-semibold mb-2">ОБЪЕКТ АРЕНДЫ</h4>
              <div className="text-sm space-y-1">
                <p><span className="text-slate-500">Название:</span> {property.name}</p>
                <p><span className="text-slate-500">Адрес:</span> {property.address}</p>
                <p><span className="text-slate-500">Площадь:</span> {property.area} м²</p>
              </div>
            </div>
          )}

          {/* Условия */}
          <div className="border rounded-lg p-4 mb-4">
            <h4 className="font-semibold mb-2">УСЛОВИЯ</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-slate-500">Начало</p><p className="font-medium">{format(new Date(contract.startDate), 'd MMMM yyyy', { locale: ru })}</p></div>
              <div><p className="text-slate-500">Окончание</p><p className="font-medium">{format(new Date(contract.endDate), 'd MMMM yyyy', { locale: ru })}</p></div>
              <div><p className="text-slate-500">Аренда</p><p className="text-xl font-bold text-blue-600">{contract.rentAmount.toLocaleString()} ₽/мес</p></div>
              <div><p className="text-slate-500">Залог</p><p className="font-bold">{contract.deposit.toLocaleString()} ₽</p></div>
            </div>
          </div>

          {/* Пункты */}
          {contract.contractTerms && contract.contractTerms.length > 0 && (
            <div className="border rounded-lg p-4 mb-4">
              <h4 className="font-semibold mb-2">ПОЛОЖЕНИЯ ДОГОВОРА</h4>
              <ol className="list-decimal list-inside space-y-1 text-sm">
                {contract.contractTerms.map((t, i) => <li key={i}>{t}</li>)}
              </ol>
            </div>
          )}

          {/* Акт приема-передачи */}
          {contract.handoverAct && (
            <div className="border rounded-lg p-4 mb-4">
              <h4 className="font-semibold mb-2">АКТ ПРИЕМА-ПЕРЕДАЧИ</h4>
              <p className="text-sm text-slate-500 mb-2">от {format(new Date(contract.handoverAct.date), 'd MMMM yyyy', { locale: ru })}</p>
              <div className="space-y-1 text-sm">
                {contract.handoverAct.items.filter(i => i.checked).map(item => (
                  <div key={item.id} className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>{item.name}</span>
                    {item.condition && <span className="text-slate-400 text-xs">({item.condition})</span>}
                  </div>
                ))}
              </div>
              {contract.handoverAct.notes && <p className="text-sm text-slate-600 mt-2">{contract.handoverAct.notes}</p>}
            </div>
          )}

          {/* Подписи */}
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-3">ПОДПИСИ СТОРОН</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-500 mb-1">Собственник:</p>
                {contract.ownerSignature ? (
                  <div>
                    <img src={contract.ownerSignature} alt="Подпись" className="h-16 border rounded" />
                    {contract.ownerSignedAt && <p className="text-xs text-green-600 mt-1">✓ {format(new Date(contract.ownerSignedAt), 'd MMM yyyy HH:mm', { locale: ru })}</p>}
                  </div>
                ) : <p className="text-sm text-slate-400 italic">Ожидается</p>}
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-1">Арендатор:</p>
                {contract.tenantSignature ? (
                  <div>
                    <img src={contract.tenantSignature} alt="Подпись" className="h-16 border rounded" />
                    {contract.tenantSignedAt && <p className="text-xs text-green-600 mt-1">✓ {format(new Date(contract.tenantSignedAt), 'd MMM yyyy HH:mm', { locale: ru })}</p>}
                  </div>
                ) : <p className="text-sm text-slate-400 italic">Ожидается</p>}
              </div>
            </div>
            {contract.signedAt && (
              <div className="mt-3 pt-3 border-t">
                <p className="text-sm text-green-700 font-medium flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Подписан {format(new Date(contract.signedAt), 'd MMMM yyyy в HH:mm', { locale: ru })}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t bg-slate-50 flex justify-end flex-shrink-0">
          <button onClick={onClose} className="px-6 py-2.5 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 font-medium">Закрыть</button>
        </div>
      </div>
    </div>
  );
}
