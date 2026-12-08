import React from 'react';
import { ManagementContract, Property, Owner } from './types';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Download, Printer, X } from 'lucide-react';

interface ManagementContractPrintProps {
  contract: ManagementContract;
  property: Property | undefined;
  owner: Owner | undefined;
  onClose: () => void;
}

export default function ManagementContractPrint({ contract, property, owner, onClose }: ManagementContractPrintProps) {
  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const printContent = document.getElementById('management-contract-print-content');
    if (!printContent) return;

    const newWin = window.open('', '', 'width=800,height=600');
    if (!newWin) return;

    newWin.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Договор управления</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; }
          h1 { text-align: center; margin-bottom: 20px; }
          h2 { margin-top: 30px; border-bottom: 2px solid #333; padding-bottom: 5px; }
          .section { margin: 20px 0; }
          .signature { margin-top: 50px; }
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
          <h3 className="font-semibold text-lg">Предпросмотр договора управления</h3>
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

        <div className="p-6 overflow-y-auto flex-1" id="management-contract-print-content">
          <h1 style={{ textAlign: 'center', fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>
            ДОГОВОР УПРАВЛЕНИЯ № {contract.id.slice(0, 8).toUpperCase()}
          </h1>
          
          <p style={{ textAlign: 'center', marginBottom: '30px' }}>
            г. _______________ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {format(new Date(contract.createdAt), 'd MMMM yyyy', { locale: ru })} г.
          </p>

          <div className="section">
            <p>
              <strong>Управляющая компания</strong>, именуемая в дальнейшем «Управляющий», с одной стороны, и
            </p>
            <p>
              <strong>{owner?.fullName || '_______________'}</strong>, именуемый в дальнейшем «Собственник», с другой стороны,
            </p>
            <p>
              заключили настоящий договор о нижеследующем:
            </p>
          </div>

          <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginTop: '30px' }}>1. ПРЕДМЕТ ДОГОВОРА</h2>
          <div className="section">
            <p>1.1. Собственник передаёт, а Управляющий принимает на себя обязанности по управлению следующим объектом недвижимости:</p>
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

          <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginTop: '30px' }}>3. ВОЗНАГРАЖДЕНИЕ УПРАВЛЯЮЩЕГО</h2>
          <div className="section">
            <p>3.1. Вознаграждение Управляющего составляет:</p>
            <ul style={{ marginLeft: '20px', marginTop: '10px' }}>
              <li>Процент от арендной платы: <strong>{contract.commissionPercent}%</strong></li>
              {contract.fixedFee && <li>Фиксированная плата: <strong>{contract.fixedFee.toLocaleString()} рублей</strong> в месяц</li>}
            </ul>
          </div>

          {contract.responsibilities && contract.responsibilities.length > 0 && (
            <>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginTop: '30px' }}>4. ОБЯЗАННОСТИ УПРАВЛЯЮЩЕГО</h2>
              <div className="section">
                <ol style={{ marginLeft: '20px' }}>
                  {contract.responsibilities.map((resp, i) => (
                    <li key={i} style={{ marginBottom: '10px' }}>{resp}</li>
                  ))}
                </ol>
              </div>
            </>
          )}

          <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginTop: '30px' }}>
            {contract.responsibilities && contract.responsibilities.length > 0 ? '5' : '4'}. ПОДПИСИ СТОРОН
          </h2>
          
          <div style={{ marginTop: '40px', display: 'flex', justifyContent: 'space-between', gap: '40px' }}>
            <div style={{ width: '45%' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>УПРАВЛЯЮЩИЙ:</p>
              <p>Управляющая компания</p>
              <div style={{ marginTop: '40px', borderTop: '1px solid #000', paddingTop: '5px' }}>
                _______________ / Представитель УК /
              </div>
            </div>

            <div style={{ width: '45%' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>СОБСТВЕННИК:</p>
              <p>{owner?.fullName || '_______________'}</p>
              {owner?.passportSeries && owner?.passportNumber && (
                <p style={{ fontSize: '14px', marginTop: '5px' }}>
                  Паспорт: {owner.passportSeries} {owner.passportNumber}<br />
                  {owner.passportIssuedBy && <>Выдан: {owner.passportIssuedBy}</>}
                </p>
              )}
              <div style={{ marginTop: '40px', borderTop: '1px solid #000', paddingTop: '5px' }}>
                _______________ / {owner?.fullName || '_______________'} /
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
