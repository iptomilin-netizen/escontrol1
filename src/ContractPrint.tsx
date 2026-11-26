import React from 'react';
import { Contract, Property, Tenant, Owner } from './types';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Download, Printer, X } from 'lucide-react';

interface ContractPrintProps {
  contract: Contract;
  property: Property | undefined;
  tenant: Tenant | undefined;
  owner: Owner | undefined;
  onClose: () => void;
}

export default function ContractPrint({ contract, property, tenant, owner, onClose }: ContractPrintProps) {
  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const printContent = document.getElementById('contract-print-content');
    if (!printContent) return;

    const newWin = window.open('', '', 'width=800,height=600');
    if (!newWin) return;

    newWin.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Договор аренды</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; }
          h1 { text-align: center; margin-bottom: 20px; }
          h2 { margin-top: 30px; border-bottom: 2px solid #333; padding-bottom: 5px; }
          .section { margin: 20px 0; }
          .signature { margin-top: 50px; display: flex; justify-content: space-between; }
          .signature-box { width: 45%; }
          .signature img { max-height: 80px; margin-top: 10px; }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        ${printContent.innerHTML}
      </body>
      </html>
    `);
    newWin.document.close();
    newWin.focus();
    setTimeout(() => {
      newWin.print();
      newWin.close();
    }, 250);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="p-4 border-b flex items-center justify-between flex-shrink-0 no-print">
          <h3 className="font-semibold text-lg">Предпросмотр договора</h3>
          <div className="flex gap-2">
            <button onClick={handleDownload} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              <Download className="w-4 h-4" /> Скачать
            </button>
            <button onClick={handlePrint} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
              <Printer className="w-4 h-4" /> Печать
            </button>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto flex-1" id="contract-print-content">
          <h1 style={{ textAlign: 'center', fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>
            ДОГОВОР АРЕНДЫ № {contract.id.slice(0, 8).toUpperCase()}
          </h1>
          
          <p style={{ textAlign: 'center', marginBottom: '30px' }}>
            г. _______________ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {format(new Date(contract.createdAt), 'd MMMM yyyy', { locale: ru })} г.
          </p>

          <div className="section">
            <p>
              <strong>{owner?.fullName || '_______________'}</strong>, именуемый в дальнейшем «Арендодатель», с одной стороны, и
            </p>
            <p>
              <strong>{tenant?.name || '_______________'}</strong>, именуемый в дальнейшем «Арендатор», с другой стороны,
            </p>
            <p>
              заключили настоящий договор о нижеследующем:
            </p>
          </div>

          <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginTop: '30px' }}>1. ПРЕДМЕТ ДОГОВОРА</h2>
          <div className="section">
            <p>1.1. Арендодатель передаёт во временное пользование Арендатору, а Арендатор принимает следующее имущество:</p>
            <p style={{ marginLeft: '20px', marginTop: '10px' }}>
              <strong>{property?.name || '_______________'}</strong><br />
              Адрес: {property?.address || '_______________'}<br />
              Площадь: {property?.area || '___'} кв.м
            </p>
          </div>

          <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginTop: '30px' }}>2. СРОК ДЕЙСТВИЯ ДОГОВОРА</h2>
          <div className="section">
            <p>2.1. Настоящий договор заключён на срок с {format(new Date(contract.startDate), 'd MMMM yyyy', { locale: ru })} по {format(new Date(contract.endDate), 'd MMMM yyyy', { locale: ru })}.</p>
          </div>

          <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginTop: '30px' }}>3. АРЕНДНАЯ ПЛАТА И ПОРЯДОК РАСЧЁТОВ</h2>
          <div className="section">
            <p>3.1. Арендная плата составляет <strong>{contract.rentAmount.toLocaleString()} ({contract.rentAmount}) рублей</strong> в месяц.</p>
            <p>3.2. Залог: <strong>{contract.deposit.toLocaleString()} ({contract.deposit}) рублей</strong>.</p>
            <p>3.3. Арендная плата вносится ежемесячно до 5 числа каждого месяца.</p>
          </div>

          {contract.contractTerms && contract.contractTerms.length > 0 && (
            <>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginTop: '30px' }}>4. УСЛОВИЯ ДОГОВОРА</h2>
              <div className="section">
                <ol style={{ marginLeft: '20px' }}>
                  {contract.contractTerms.map((term, i) => (
                    <li key={i} style={{ marginBottom: '10px' }}>{term}</li>
                  ))}
                </ol>
              </div>
            </>
          )}

          <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginTop: '30px' }}>
            {contract.contractTerms && contract.contractTerms.length > 0 ? '5' : '4'}. ПОДПИСИ СТОРОН
          </h2>
          
          <div style={{ marginTop: '40px', display: 'flex', justifyContent: 'space-between', gap: '40px' }}>
            <div style={{ width: '45%' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>АРЕНДОДАТЕЛЬ:</p>
              <p>{owner?.fullName || '_______________'}</p>
              {contract.ownerPassport && (
                <>
                  <p style={{ fontSize: '14px', marginTop: '5px' }}>
                    Паспорт: {contract.ownerPassport.series} {contract.ownerPassport.number}<br />
                    Выдан: {contract.ownerPassport.issuedBy}
                  </p>
                </>
              )}
              {contract.ownerSignature && (
                <div style={{ marginTop: '20px' }}>
                  <p style={{ fontSize: '12px', color: '#666' }}>Подпись:</p>
                  <img src={contract.ownerSignature} alt="Подпись" style={{ maxHeight: '80px', marginTop: '5px' }} />
                  {contract.ownerSignedAt && (
                    <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                      {format(new Date(contract.ownerSignedAt), 'd MMMM yyyy в HH:mm', { locale: ru })}
                    </p>
                  )}
                </div>
              )}
              <div style={{ marginTop: '40px', borderTop: '1px solid #000', paddingTop: '5px' }}>
                _______________ / {owner?.fullName || '_______________'} /
              </div>
            </div>

            <div style={{ width: '45%' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>АРЕНДАТОР:</p>
              <p>{tenant?.name || '_______________'}</p>
              {contract.tenantPassport && (
                <>
                  <p style={{ fontSize: '14px', marginTop: '5px' }}>
                    Паспорт: {contract.tenantPassport.series} {contract.tenantPassport.number}<br />
                    Выдан: {contract.tenantPassport.issuedBy}
                  </p>
                </>
              )}
              {contract.tenantSignature && (
                <div style={{ marginTop: '20px' }}>
                  <p style={{ fontSize: '12px', color: '#666' }}>Подпись:</p>
                  <img src={contract.tenantSignature} alt="Подпись" style={{ maxHeight: '80px', marginTop: '5px' }} />
                  {contract.tenantSignedAt && (
                    <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                      {format(new Date(contract.tenantSignedAt), 'd MMMM yyyy в HH:mm', { locale: ru })}
                    </p>
                  )}
                </div>
              )}
              <div style={{ marginTop: '40px', borderTop: '1px solid #000', paddingTop: '5px' }}>
                _______________ / {tenant?.name || '_______________'} /
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
