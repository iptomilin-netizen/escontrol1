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
    draft: 'Черновик',
    pending_signatures: 'Ожидает подписания',
    signed: 'Подписан',
    terminated: 'Расторгнут',
  };

  const statusColors: Record<string, string> = {
    draft: 'bg-slate-100 text-slate-700',
    pending_signatures: 'bg-yellow-100 text-yellow-700',
    signed: 'bg-green-100 text-green-700',
    terminated: 'bg-red-100 text-red-700',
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
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {/* Статус */}
          <div className="mb-6">
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${statusColors[contract.status]}`}>
              {statusLabels[contract.status]}
            </span>
          </div>

          {/* Стороны договора */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="border rounded-lg p-4">
              <h4 className="font-semibold text-blue-600 mb-3">СОБСТВЕННИК (Арендодатель)</h4>
              {owner && (
                <div className="space-y-2 text-sm">
                  <p><span className="text-slate-500">ФИО:</span> {contract.ownerPassport?.fullName || owner.fullName}</p>
                  {contract.ownerPassport && (
                    <>
                      <p><span className="text-slate-500">Паспорт:</span> {contract.ownerPassport.series} {contract.ownerPassport.number}</p>
                      <p><span className="text-slate-500">Выдан:</span> {contract.ownerPassport.issuedBy}</p>
                      <p><span className="text-slate-500">Дата:</span> {contract.ownerPassport.issueDate}</p>
                      <p><span className="text-slate-500">Адрес:</span> {contract.ownerPassport.registrationAddress}</p>
                    </>
                  )}
                  <p><span className="text-slate-500">Телефон:</span> {owner.phone}</p>
                </div>
              )}
            </div>

            <div className="border rounded-lg p-4">
              <h4 className="font-semibold text-emerald-600 mb-3">АРЕНДАТОР</h4>
              {tenant && (
                <div className="space-y-2 text-sm">
                  <p><span className="text-slate-500">ФИО:</span> {contract.tenantPassport?.fullName || tenant.name}</p>
                  {contract.tenantPassport && (
                    <>
                      <p><span className="text-slate-500">Паспорт:</span> {contract.tenantPassport.series} {contract.tenantPassport.number}</p>
                      <p><span className="text-slate-500">Выдан:</span> {contract.tenantPassport.issuedBy}</p>
                      <p><span className="text-slate-500">Дата:</span> {contract.tenantPassport.issueDate}</p>
                      <p><span className="text-slate-500">Адрес:</span> {contract.tenantPassport.registrationAddress}</p>
                    </>
                  )}
                  <p><span className="text-slate-500">Телефон:</span> {tenant.phone}</p>
                </div>
              )}
            </div>
          </div>

          {/* Объект */}
          {property && (
            <div className="border rounded-lg p-4 mb-6">
              <h4 className="font-semibold mb-3">ОБЪЕКТ АРЕНДЫ</h4>
              <div className="text-sm space-y-2">
                <p><span className="text-slate-500">Название:</span> {property.name}</p>
                <p><span className="text-slate-500">Адрес:</span> {property.address}</p>
                <p><span className="text-slate-500">Тип:</span> {property.type}</p>
                <p><span className="text-slate-500">Площадь:</span> {property.area} м²</p>
              </div>
            </div>
          )}

          {/* Условия */}
          <div className="border rounded-lg p-4 mb-6">
            <h4 className="font-semibold mb-3">УСЛОВИЯ ДОГОВОРА</h4>
            <div className="text-sm space-y-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-500">Дата начала</p>
                  <p className="font-medium">{format(new Date(contract.startDate), 'd MMMM yyyy', { locale: ru })}</p>
                </div>
                <div>
                  <p className="text-slate-500">Дата окончания</p>
                  <p className="font-medium">{format(new Date(contract.endDate), 'd MMMM yyyy', { locale: ru })}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-3">
                <div>
                  <p className="text-slate-500">Арендная плата</p>
                  <p className="text-xl font-bold text-blue-600">{contract.rentAmount.toLocaleString()} ₽<span className="text-sm text-slate-400">/мес</span></p>
                </div>
                <div>
                  <p className="text-slate-500">Залог</p>
                  <p className="text-xl font-bold">{contract.deposit.toLocaleString()} ₽</p>
                </div>
              </div>
            </div>
          </div>

          {/* Пункты договора */}
          {contract.contractTerms && contract.contractTerms.length > 0 && (
            <div className="border rounded-lg p-4 mb-6">
              <h4 className="font-semibold mb-3">ПОЛОЖЕНИЯ ДОГОВОРА</h4>
              <ol className="list-decimal list-inside space-y-2 text-sm">
                {contract.contractTerms.map((term, i) => (
                  <li key={i} className="text-slate-700">{term}</li>
                ))}
              </ol>
            </div>
          )}

          {/* Подписи */}
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-4">ПОДПИСИ СТОРОН</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-slate-500 mb-2">Подпись собственника:</p>
                {contract.ownerSignature ? (
                  <div>
                    <img src={contract.ownerSignature} alt="Подпись" className="h-16 border rounded" />
                    {contract.ownerSignedAt && (
                      <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Подписано {format(new Date(contract.ownerSignedAt), 'd MMM yyyy в HH:mm', { locale: ru })}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 italic">Ожидается подпись</p>
                )}
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-2">Подпись арендатора:</p>
                {contract.tenantSignature ? (
                  <div>
                    <img src={contract.tenantSignature} alt="Подпись" className="h-16 border rounded" />
                    {contract.tenantSignedAt && (
                      <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Подписано {format(new Date(contract.tenantSignedAt), 'd MMM yyyy в HH:mm', { locale: ru })}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 italic">Ожидается подпись</p>
                )}
              </div>
            </div>
            {contract.signedAt && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-green-700 font-medium flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Договор подписан обеими сторонами {format(new Date(contract.signedAt), 'd MMMM yyyy в HH:mm', { locale: ru })}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t bg-slate-50 flex justify-end flex-shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 font-medium"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
